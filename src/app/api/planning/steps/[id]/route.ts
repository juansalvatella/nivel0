import { asBool, asInt, asOptionalInt, asString, handleRouteError, json, readJson } from "@/lib/http";
import { ownerWrite } from "@/lib/owner";
import { deletePlanningStep, updatePlanningStep } from "@/lib/planning";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const denied = await ownerWrite(request);
    if (denied) return denied;
    const id = asInt(Number((await context.params).id), "paso", 1, 1_000_000);
    const body = await readJson<Record<string, unknown>>(request);
    await updatePlanningStep(id, {
      title: asString(body.title, 160, "paso", true),
      notes: asString(body.notes, 2000, "notas"),
      skillId: asOptionalInt(body.skillId, "habilidad", 1, 1_000_000),
      done: asBool(body.done),
    });
    return json({ ok: true });
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const denied = await ownerWrite(request);
    if (denied) return denied;
    const id = asInt(Number((await context.params).id), "paso", 1, 1_000_000);
    await deletePlanningStep(id);
    return json({ ok: true });
  } catch (err) {
    return handleRouteError(err);
  }
}
