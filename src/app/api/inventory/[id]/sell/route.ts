import { sellItem } from "@/lib/game";
import { asInt, asNumber, asString, handleRouteError, json, readJson } from "@/lib/http";
import { ownerWrite } from "@/lib/owner";
import { normalizeYoutubeUrl } from "@/lib/youtube";

export const dynamic = "force-dynamic";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const denied = await ownerWrite(request);
    if (denied) return denied;
    const id = asInt(Number((await context.params).id), "objeto", 1, 1_000_000);
    const body = await readJson<Record<string, unknown>>(request);
    const saleCents = asInt(body.saleCents, "importe", 1, 100_000_000);
    await sellItem(
      id,
      asNumber(body.quantity ?? 1, "cantidad", 0.01, 100000),
      saleCents,
      asString(body.notes, 300, "notas"),
      normalizeYoutubeUrl(asString(body.youtubeUrl, 200, "vídeo")),
    );
    return json({ ok: true });
  } catch (err) {
    return handleRouteError(err);
  }
}
