import { tradeItem } from "@/lib/game";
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
    const money = body.moneyCents == null || body.moneyCents === "" ? 0 : Number(body.moneyCents);
    if (!Number.isInteger(money) || money < -100_000_000 || money > 100_000_000) throw new Error("importe");
    const receivedName = asString(body.receivedName, 80, "objeto recibido");
    await tradeItem({
      id,
      quantity: asNumber(body.quantity ?? 1, "cantidad", 0.01, 100000),
      receivedName,
      receivedQuantity: receivedName ? asNumber(body.receivedQuantity ?? 1, "cantidad recibida", 0.01, 100000) : 0,
      receivedIcon: asString(body.receivedIcon, 8, "icono"),
      moneyCents: money,
      notes: asString(body.notes, 300, "notas"),
      youtubeUrl: normalizeYoutubeUrl(asString(body.youtubeUrl, 200, "vídeo")),
    });
    return json({ ok: true });
  } catch (err) {
    return handleRouteError(err);
  }
}
