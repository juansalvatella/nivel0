import { createPillar, reorderPillars } from "@/lib/game";
import { asString, handleRouteError, json, readJson } from "@/lib/http";
import { ownerWrite } from "@/lib/owner";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const denied = await ownerWrite(request);
    if (denied) return denied;
    const body = await readJson<Record<string, unknown>>(request);
    if (Array.isArray(body.order)) {
      await reorderPillars(body.order.map((id) => asString(id, 8, "orden", true)));
      return json({ ok: true });
    }
    const id = await createPillar(asString(body.name, 80, "nombre", true), asString(body.blurb, 160, "texto"));
    return json({ id });
  } catch (err) {
    return handleRouteError(err);
  }
}
