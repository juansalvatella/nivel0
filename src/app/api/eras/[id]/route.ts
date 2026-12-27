import { deleteEra, updateEra } from "@/lib/game";
import { asInt, asString, handleRouteError, json, readJson } from "@/lib/http";
import { ownerWrite } from "@/lib/owner";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const denied = await ownerWrite(request);
    if (denied) return denied;
    const id = asInt(Number((await context.params).id), "era", 1, 1_000_000);
    const body = await readJson<Record<string, unknown>>(request);
    await updateEra(id, asString(body.name, 80, "nombre", true));
    return json({ ok: true });
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const denied = await ownerWrite(request);
    if (denied) return denied;
    const id = asInt(Number((await context.params).id), "era", 1, 1_000_000);
    await deleteEra(id);
    return json({ ok: true });
  } catch (err) {
    return handleRouteError(err);
  }
}
