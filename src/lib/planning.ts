import { sql, withTransaction, type SqlClient } from "./db";
import { HttpError } from "./http";

type Row = Record<string, unknown>;

function num(value: unknown) {
  return typeof value === "number" ? value : Number(value);
}

function str(value: unknown) {
  return value == null ? "" : String(value);
}

export type SkillPlan = {
  skillId: number;
  tools: string;
  materials: string;
  episodeIdeas: string;
  notes: string;
};

export type PlanningNote = {
  id: number;
  body: string;
  skillId: number | null;
  sortOrder: number;
};

export type PlanningStep = {
  id: number;
  title: string;
  notes: string;
  skillId: number | null;
  done: boolean;
  sortOrder: number;
};

export type PlanningState = {
  skillPlans: SkillPlan[];
  notes: PlanningNote[];
  steps: PlanningStep[];
};

async function assertSkill(skillId: number | null, tx?: SqlClient) {
  if (skillId == null) return;
  const q = tx ? tx.query.bind(tx) : sql;
  const rows = await q("select id from skills where id = $1", [skillId]);
  if (!rows[0]) throw new HttpError("Esa habilidad no existe.", 400);
}

export async function loadPlanning(): Promise<PlanningState> {
  const [plans, notes, steps] = await Promise.all([
    sql<Row>("select skill_id, tools, materials, episode_ideas, notes from skill_plans order by skill_id"),
    sql<Row>("select id, body, skill_id, sort_order from planning_notes order by sort_order, id"),
    sql<Row>("select id, title, notes, skill_id, done, sort_order from planning_steps order by sort_order, id"),
  ]);
  return {
    skillPlans: plans.map(
      (row): SkillPlan => ({
        skillId: num(row.skill_id),
        tools: str(row.tools),
        materials: str(row.materials),
        episodeIdeas: str(row.episode_ideas),
        notes: str(row.notes),
      }),
    ),
    notes: notes.map(
      (row): PlanningNote => ({
        id: num(row.id),
        body: str(row.body),
        skillId: row.skill_id == null ? null : num(row.skill_id),
        sortOrder: num(row.sort_order),
      }),
    ),
    steps: steps.map(
      (row): PlanningStep => ({
        id: num(row.id),
        title: str(row.title),
        notes: str(row.notes),
        skillId: row.skill_id == null ? null : num(row.skill_id),
        done: Boolean(row.done),
        sortOrder: num(row.sort_order),
      }),
    ),
  };
}

export async function saveSkillPlan(
  skillId: number,
  input: { tools: string; materials: string; episodeIdeas: string; notes: string },
) {
  await assertSkill(skillId);
  await sql(
    `insert into skill_plans (skill_id, tools, materials, episode_ideas, notes, updated_at)
     values ($1, $2, $3, $4, $5, now())
     on conflict (skill_id) do update set
       tools = excluded.tools,
       materials = excluded.materials,
       episode_ideas = excluded.episode_ideas,
       notes = excluded.notes,
       updated_at = now()`,
    [skillId, input.tools, input.materials, input.episodeIdeas, input.notes],
  );
}

export async function createPlanningNote(body: string, skillId: number | null) {
  await assertSkill(skillId);
  const order = await sql<{ n: string }>("select coalesce(max(sort_order), -1) + 1 as n from planning_notes");
  const rows = await sql<{ id: number }>(
    "insert into planning_notes (body, skill_id, sort_order) values ($1, $2, $3) returning id",
    [body, skillId, Number(order[0]?.n ?? 0)],
  );
  return num(rows[0].id);
}

export async function updatePlanningNote(id: number, input: { body: string; skillId: number | null }) {
  await assertSkill(input.skillId);
  const rows = await sql(
    "update planning_notes set body = $2, skill_id = $3, updated_at = now() where id = $1 returning id",
    [id, input.body, input.skillId],
  );
  if (!rows[0]) throw new HttpError("Esa nota no existe.", 404);
}

export async function deletePlanningNote(id: number) {
  const rows = await sql("delete from planning_notes where id = $1 returning id", [id]);
  if (!rows[0]) throw new HttpError("Esa nota no existe.", 404);
}

export async function reorderPlanningNotes(ids: number[]) {
  await withTransaction(async (tx) => {
    for (let i = 0; i < ids.length; i += 1) {
      await tx.query("update planning_notes set sort_order = $2, updated_at = now() where id = $1", [ids[i], i]);
    }
  });
}

export async function createPlanningStep(input: { title: string; notes: string; skillId: number | null }) {
  await assertSkill(input.skillId);
  const order = await sql<{ n: string }>("select coalesce(max(sort_order), -1) + 1 as n from planning_steps");
  const rows = await sql<{ id: number }>(
    "insert into planning_steps (title, notes, skill_id, sort_order) values ($1, $2, $3, $4) returning id",
    [input.title, input.notes, input.skillId, Number(order[0]?.n ?? 0)],
  );
  return num(rows[0].id);
}

export async function updatePlanningStep(
  id: number,
  input: { title: string; notes: string; skillId: number | null; done: boolean },
) {
  await assertSkill(input.skillId);
  const rows = await sql(
    `update planning_steps set title = $2, notes = $3, skill_id = $4, done = $5, updated_at = now()
     where id = $1 returning id`,
    [id, input.title, input.notes, input.skillId, input.done],
  );
  if (!rows[0]) throw new HttpError("Ese paso no existe.", 404);
}

export async function deletePlanningStep(id: number) {
  const rows = await sql("delete from planning_steps where id = $1 returning id", [id]);
  if (!rows[0]) throw new HttpError("Ese paso no existe.", 404);
}

export async function reorderPlanningSteps(ids: number[]) {
  await withTransaction(async (tx) => {
    for (let i = 0; i < ids.length; i += 1) {
      await tx.query("update planning_steps set sort_order = $2, updated_at = now() where id = $1", [ids[i], i]);
    }
  });
}
