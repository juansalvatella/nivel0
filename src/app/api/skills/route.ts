import { createSkill, reorderSkills } from "@/lib/game";
import { asInt, asOptionalInt, asString, handleRouteError, json, readJson } from "@/lib/http";
import { ownerWrite } from "@/lib/owner";
import { PILLARS, type PillarId } from "@/lib/types";

export const dynamic = "force-dynamic";

function pillarOf(value: unknown): PillarId {
  const id = asString(value, 1, "pilar", true);
  if (!PILLARS.some((p) => p.id === id)) throw new Error("pilar");
  return id as PillarId;
}

export async function POST(request: Request) {
  try {
    const denied = await ownerWrite(request);
    if (denied) return denied;
    const body = await readJson<Record<string, unknown>>(request);
    if (Array.isArray(body.order)) {
      await reorderSkills(body.order.map((id) => asInt(id, "orden", 1, 1_000_000)));
      return json({ ok: true });
    }
    const prerequisiteIds = Array.isArray(body.prerequisiteIds)
      ? body.prerequisiteIds.map((id) => asInt(id, "prerrequisito", 1, 1_000_000))
      : [];
    const id = await createSkill({
      name: asString(body.name, 80, "nombre", true),
      pillar: pillarOf(body.pillar),
      eraId: asOptionalInt(body.eraId, "era", 1, 1_000_000),
      description: asString(body.description, 400, "descripción"),
      level1: asString(body.level1, 160, "nivel 1"),
      level2: asString(body.level2, 160, "nivel 2"),
      level3: asString(body.level3, 160, "nivel 3"),
      level4: asString(body.level4, 160, "nivel 4"),
      prerequisiteIds,
    });
    return json({ id });
  } catch (err) {
    return handleRouteError(err);
  }
}
