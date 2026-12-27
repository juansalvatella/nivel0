import { asInt, asOptionalInt, asString, handleRouteError, json, readJson } from "@/lib/http";
import { ownerWrite } from "@/lib/owner";
import { createPlanningNote, reorderPlanningNotes } from "@/lib/planning";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const denied = await ownerWrite(request);
    if (denied) return denied;
    const body = await readJson<Record<string, unknown>>(request);
    if (Array.isArray(body.order)) {
      await reorderPlanningNotes(body.order.map((id) => asInt(id, "orden", 1, 1_000_000)));
      return json({ ok: true });
    }
    const id = await createPlanningNote(
      asString(body.body, 2000, "nota", true),
      asOptionalInt(body.skillId, "habilidad", 1, 1_000_000),
    );
    return json({ id });
  } catch (err) {
    return handleRouteError(err);
  }
}
