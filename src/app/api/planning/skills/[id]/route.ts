import { asInt, asString, handleRouteError, json, readJson } from "@/lib/http";
import { ownerWrite } from "@/lib/owner";
import { saveSkillPlan } from "@/lib/planning";

export const dynamic = "force-dynamic";

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const denied = await ownerWrite(request);
    if (denied) return denied;
    const id = asInt(Number((await context.params).id), "habilidad", 1, 1_000_000);
    const body = await readJson<Record<string, unknown>>(request);
    await saveSkillPlan(id, {
      tools: asString(body.tools, 2000, "herramientas"),
      materials: asString(body.materials, 2000, "materiales"),
      episodeIdeas: asString(body.episodeIdeas, 2000, "ideas"),
      notes: asString(body.notes, 4000, "notas"),
    });
    return json({ ok: true });
  } catch (err) {
    return handleRouteError(err);
  }
}
