import { deleteTrophy, updateTrophy } from "@/lib/game";
import { asBool, asInt, asString, handleRouteError, json, readJson } from "@/lib/http";
import { ownerWrite } from "@/lib/owner";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const denied = await ownerWrite(request);
    if (denied) return denied;
    const id = asInt(Number((await context.params).id), "trofeo", 1, 1_000_000);
    const body = await readJson<Record<string, unknown>>(request);
    const unlocked = asBool(body.unlocked);
    const unlockedAt = unlocked ? asString(body.unlockedAt, 10, "fecha", true) : null;
    await updateTrophy(id, {
      title: asString(body.title, 80, "título", true),
      description: asString(body.description, 240, "descripción"),
      unlocked,
      unlockedAt,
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
    const id = asInt(Number((await context.params).id), "trofeo", 1, 1_000_000);
    await deleteTrophy(id);
    return json({ ok: true });
  } catch (err) {
    return handleRouteError(err);
  }
}
