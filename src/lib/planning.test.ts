import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

delete process.env.DATABASE_URL;
delete process.env.CURSOR_APP_ID;
process.env.AUTH_SECRET = "test-secret-for-nivel0-auth";
process.env.ALLOWED_EMAILS = "owner@example.com";

const SECRET = "PLAN_SECRET_NIVEL0_PRIVADO";

let game: typeof import("./game");
let planning: typeof import("./planning");
let owner: typeof import("./owner");
let mobileAuth: typeof import("./mobileAuth");
let stateRoute: typeof import("../app/api/state/route");
let planningRoute: typeof import("../app/api/planning/route");
let skillPlanRoute: typeof import("../app/api/planning/skills/[id]/route");
let notesRoute: typeof import("../app/api/planning/notes/route");
let stepsRoute: typeof import("../app/api/planning/steps/route");
let sessionRoute: typeof import("../app/api/session/route");

before(async () => {
  game = await import("./game");
  planning = await import("./planning");
  owner = await import("./owner");
  mobileAuth = await import("./mobileAuth");
  stateRoute = await import("../app/api/state/route");
  planningRoute = await import("../app/api/planning/route");
  skillPlanRoute = await import("../app/api/planning/skills/[id]/route");
  notesRoute = await import("../app/api/planning/notes/route");
  stepsRoute = await import("../app/api/planning/steps/route");
  sessionRoute = await import("../app/api/session/route");
});

async function ownerToken() {
  return mobileAuth.signAppSession({ email: "owner@example.com", name: "Owner", provider: "apple" });
}

function jsonBody(data: unknown) {
  return JSON.stringify(data);
}

describe("private planning", () => {
  it("stores skill plans, notes and steps without putting them in public state", async () => {
    await planning.saveSkillPlan(1, {
      tools: `${SECRET} tools`,
      materials: `${SECRET} materials`,
      episodeIdeas: `${SECRET} ideas`,
      notes: `${SECRET} notes`,
    });
    const noteId = await planning.createPlanningNote(`${SECRET} idea suelta`, null);
    const attachedId = await planning.createPlanningNote(`${SECRET} idea ligada`, 1);
    const stepId = await planning.createPlanningStep({
      title: `${SECRET} episodio`,
      notes: `${SECRET} paso`,
      skillId: 6,
    });

    const stored = await planning.loadPlanning();
    assert.equal(stored.skillPlans.some((plan) => plan.notes.includes(SECRET)), true);
    assert.equal(stored.notes.some((note) => note.id === noteId), true);
    assert.equal(stored.notes.some((note) => note.id === attachedId && note.skillId === 1), true);
    assert.equal(stored.steps.some((step) => step.id === stepId), true);

    const state = await game.loadState();
    const dumped = JSON.stringify(state);
    assert.equal(dumped.includes(SECRET), false);
    assert.equal("skillPlans" in state, false);
    assert.equal("planning" in state, false);
    assert.equal(state.activity.some((entry) => `${entry.title} ${entry.detail}`.includes(SECRET)), false);
    assert.equal(state.pillars.length >= 4, true);
  });

  it("keeps planning out of unauthenticated HTTP responses", async () => {
    const publicState = await stateRoute.GET();
    const publicJson = await publicState.text();
    assert.equal(publicState.status, 200);
    assert.equal(publicJson.includes(SECRET), false);
    assert.equal(publicJson.includes("skillPlans"), false);
    assert.equal(publicJson.includes("episodeIdeas"), false);

    const anonymousPlanning = await planningRoute.GET(new Request("http://nivel0.local/api/planning"));
    assert.equal(anonymousPlanning.status, 401);
    assert.equal((await anonymousPlanning.text()).includes(SECRET), false);

    const anonymousWrite = await skillPlanRoute.PUT(
      new Request("http://nivel0.local/api/planning/skills/1", {
        method: "PUT",
        headers: { "content-type": "application/json", "sec-fetch-site": "same-origin" },
        body: jsonBody({ tools: SECRET, materials: "", episodeIdeas: "", notes: "" }),
      }),
      { params: Promise.resolve({ id: "1" }) },
    );
    assert.equal(anonymousWrite.status, 401);

    const session = await sessionRoute.GET(new Request("http://nivel0.local/api/session"));
    const sessionJson = await session.text();
    assert.equal(sessionJson.includes(SECRET), false);
  });

  it("lets the authenticated owner read and write planning", async () => {
    const token = await ownerToken();
    const read = await planningRoute.GET(
      new Request("http://nivel0.local/api/planning", { headers: { authorization: `Bearer ${token}` } }),
    );
    assert.equal(read.status, 200);
    const body = (await read.json()) as { skillPlans: { notes: string }[] };
    assert.equal(body.skillPlans.some((plan) => plan.notes.includes(SECRET)), true);

    const write = await notesRoute.POST(
      new Request("http://nivel0.local/api/planning/notes", {
        method: "POST",
        headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
        body: jsonBody({ body: `${SECRET} captura`, skillId: null }),
      }),
    );
    assert.equal(write.status, 200);

    const step = await stepsRoute.POST(
      new Request("http://nivel0.local/api/planning/steps", {
        method: "POST",
        headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
        body: jsonBody({ title: `${SECRET} siguiente`, skillId: 1 }),
      }),
    );
    assert.equal(step.status, 200);

    const denied = await owner.ownerRead(new Request("http://nivel0.local/api/planning"));
    assert.equal(denied?.status, 401);
  });
});
