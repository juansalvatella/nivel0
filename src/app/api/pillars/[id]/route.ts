import { deletePillar, updatePillar } from "@/lib/game";
import { asString, handleRouteError, json, readJson } from "@/lib/http";
import { ownerWrite } from "@/lib/owner";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const denied = await ownerWrite(request);
    if (denied) return denied;
    const id = asString((await context.params).id, 8, "pilar", true);
    const body = await readJson<Record<string, unknown>>(request);
    await updatePillar(id, asString(body.name, 80, "nombre", true), asString(body.blurb, 160, "texto"));
    return json({ ok: true });
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const denied = await ownerWrite(request);
    if (denied) return denied;
    const id = asString((await context.params).id, 8, "pilar", true);
    await deletePillar(id);
    return json({ ok: true });
  } catch (err) {
    return handleRouteError(err);
  }
}
