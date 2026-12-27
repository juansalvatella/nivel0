import { deleteEpisode, updateEpisode } from "@/lib/game";
import { asInt, handleRouteError, json, readJson } from "@/lib/http";
import { ownerWrite } from "@/lib/owner";
import { parseEpisode } from "@/lib/episodeInput";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const denied = await ownerWrite(request);
    if (denied) return denied;
    const id = asInt(Number((await context.params).id), "episodio", 1, 1_000_000);
    const body = await readJson<Record<string, unknown>>(request);
    await updateEpisode(id, parseEpisode(body));
    return json({ ok: true });
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const denied = await ownerWrite(request);
    if (denied) return denied;
    const id = asInt(Number((await context.params).id), "episodio", 1, 1_000_000);
    await deleteEpisode(id);
    return json({ ok: true });
  } catch (err) {
    return handleRouteError(err);
  }
}
