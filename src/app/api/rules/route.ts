import { saveRules } from "@/lib/game";
import { asString, handleRouteError, json, readJson } from "@/lib/http";
import { ownerWrite } from "@/lib/owner";

export const dynamic = "force-dynamic";

export async function PUT(request: Request) {
  try {
    const denied = await ownerWrite(request);
    if (denied) return denied;
    const body = await readJson<{ rules?: unknown }>(request);
    if (!Array.isArray(body.rules) || body.rules.length > 30) {
      return json({ error: "Las reglas no son válidas." }, 400);
    }
    const rules = body.rules.map((rule) => asString(rule, 280, "regla", true));
    await saveRules(rules);
    return json({ ok: true });
  } catch (err) {
    return handleRouteError(err);
  }
}
