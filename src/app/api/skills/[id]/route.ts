import { deleteSkill, updateSkill } from "@/lib/game";
import { asInt, asOptionalInt, asString, handleRouteError, json, readJson } from "@/lib/http";
import { ownerWrite } from "@/lib/owner";
import { normalizeYoutubeUrl } from "@/lib/youtube";
import { PILLARS, type PillarId } from "@/lib/types";

export const dynamic = "force-dynamic";

function pillarOf(value: unknown): PillarId {
  const id = asString(value, 1, "pilar", true);
  if (!PILLARS.some((p) => p.id === id)) throw new Error("pilar");
  return id as PillarId;
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const denied = await ownerWrite(request);
    if (denied) return denied;
    const id = asInt(Number((await context.params).id), "habilidad", 1, 1_000_000);
    const body = await readJson<Record<string, unknown>>(request);
    const prerequisiteIds = Array.isArray(body.prerequisiteIds)
      ? body.prerequisiteIds.map((item) => asInt(item, "prerrequisito", 1, 1_000_000))
      : [];
    await updateSkill(id, {
      name: asString(body.name, 80, "nombre", true),
      pillar: pillarOf(body.pillar),
      eraId: asOptionalInt(body.eraId, "era", 1, 1_000_000),
      description: asString(body.description, 400, "descripción"),
      level: asInt(body.level, "nivel", 0, 4),
      level1: asString(body.level1, 160, "nivel 1"),
      level2: asString(body.level2, 160, "nivel 2"),
      level3: asString(body.level3, 160, "nivel 3"),
      level4: asString(body.level4, 160, "nivel 4"),
      prerequisiteIds,
      youtubeUrl: normalizeYoutubeUrl(asString(body.youtubeUrl, 200, "vídeo")),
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
    const id = asInt(Number((await context.params).id), "habilidad", 1, 1_000_000);
    await deleteSkill(id);
    return json({ ok: true });
  } catch (err) {
    return handleRouteError(err);
  }
}
