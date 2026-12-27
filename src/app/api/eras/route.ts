import { createEra, reorderEras } from "@/lib/game";
import { asInt, asString, handleRouteError, json, readJson } from "@/lib/http";
import { ownerWrite } from "@/lib/owner";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const denied = await ownerWrite(request);
    if (denied) return denied;
    const body = await readJson<Record<string, unknown>>(request);
    if (Array.isArray(body.order)) {
      await reorderEras(body.order.map((id) => asInt(id, "orden", 1, 1_000_000)));
      return json({ ok: true });
    }
    const id = await createEra(asString(body.name, 80, "nombre", true));
    return json({ id });
  } catch (err) {
    return handleRouteError(err);
  }
}
