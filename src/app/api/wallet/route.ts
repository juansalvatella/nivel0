import { recordWalletMove } from "@/lib/game";
import { asInt, asString, handleRouteError, json, readJson } from "@/lib/http";
import { ownerWrite } from "@/lib/owner";
import { normalizeYoutubeUrl } from "@/lib/youtube";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const denied = await ownerWrite(request);
    if (denied) return denied;
    const body = await readJson<Record<string, unknown>>(request);
    const direction = body.direction === "out" ? "out" : body.direction === "in" ? "in" : null;
    if (!direction) return json({ error: "El movimiento no es válido." }, 400);
    await recordWalletMove({
      direction,
      kind: asString(body.kind, 40, "tipo") || (direction === "in" ? "income" : "expense"),
      amountCents: asInt(body.amountCents, "importe", 1, 100_000_000),
      title: asString(body.title, 120, "concepto", true),
      notes: asString(body.notes, 300, "notas"),
      youtubeUrl: normalizeYoutubeUrl(asString(body.youtubeUrl, 200, "vídeo")),
    });
    return json({ ok: true });
  } catch (err) {
    return handleRouteError(err);
  }
}
