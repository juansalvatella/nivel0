import { asInt, asOptionalInt, asString, handleRouteError, json, readJson } from "@/lib/http";
import { ownerWrite } from "@/lib/owner";
import { deletePlanningNote, updatePlanningNote } from "@/lib/planning";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const denied = await ownerWrite(request);
    if (denied) return denied;
    const id = asInt(Number((await context.params).id), "nota", 1, 1_000_000);
    const body = await readJson<Record<string, unknown>>(request);
    await updatePlanningNote(id, {
      body: asString(body.body, 2000, "nota", true),
      skillId: asOptionalInt(body.skillId, "habilidad", 1, 1_000_000),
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
    const id = asInt(Number((await context.params).id), "nota", 1, 1_000_000);
    await deletePlanningNote(id);
    return json({ ok: true });
  } catch (err) {
    return handleRouteError(err);
  }
}
