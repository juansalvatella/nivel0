import { asBool, asInt, asOptionalInt, asString } from "./http";
import type { InventorySnapshotItem } from "./types";
import { normalizeYoutubeUrl } from "./youtube";

export function parseEpisode(body: Record<string, unknown>) {
  const sold = asBool(body.sold);
  return {
    number: asInt(body.number, "número", 1, 10000),
    title: asString(body.title, 120, "título", true),
    date: asString(body.date, 10, "fecha", true),
    youtubeUrl: normalizeYoutubeUrl(asString(body.youtubeUrl, 200, "vídeo")),
    skillId: asOptionalInt(body.skillId, "habilidad", 1, 1_000_000),
    targetLevel: asOptionalInt(body.targetLevel, "nivel objetivo", 0, 4),
    startingInventory: parseSnapshot(body.startingInventory),
    startingNotes: asString(body.startingNotes, 800, "inventario inicial"),
    process: asString(body.process, 4000, "proceso"),
    failures: asString(body.failures, 2000, "fallos"),
    result: asString(body.result, 2000, "resultado"),
    leveledUp: asBool(body.leveledUp),
    sold,
    saleCents: sold ? asInt(body.saleCents ?? 0, "venta", 0, 100_000_000) : 0,
    endingInventory: parseSnapshot(body.endingInventory),
    endingNotes: asString(body.endingNotes, 800, "inventario final"),
    applyLevel: asBool(body.applyLevel),
    applySale: asBool(body.applySale),
    draft: asBool(body.draft),
  };
}

function parseSnapshot(value: unknown): InventorySnapshotItem[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 80).map((item) => {
    const row = (item ?? {}) as Record<string, unknown>;
    return {
      name: asString(row.name, 80, "objeto"),
      quantity: Number(row.quantity) || 0,
      category: asString(row.category, 40, "categoría"),
      icon: asString(row.icon, 8, "icono"),
    };
  });
}
