import type { GameState, PillarId, Skill } from "./types";

export const PILLAR_SHORT: Record<PillarId, string> = {
  A: "Bio",
  B: "Forja",
  C: "Taller",
  D: "Mercado",
};

export const SKILL_GLYPH: Record<string, string> = {
  Jardinería: "leaf",
  "Agricultura básica": "wheat",
  Fermentación: "jar",
  Cocina: "pot",
  Conservación: "crate",
  Cerámica: "vase",
  "Gestión del fuego": "flame",
  Metalurgia: "ingot",
  Herrería: "hammer",
  Carpintería: "saw",
  Cuero: "hide",
  "Lockpicking (legal)": "pick",
  Afilado: "blade",
  Reparación: "wrench",
  "Electrónica básica": "chip",
  "Venta directa": "tag",
  Trueque: "swap",
  Encargos: "scroll",
  "Contenido digital": "play",
};

export const PILLAR_GLYPH: Record<PillarId, string> = {
  A: "leaf",
  B: "flame",
  C: "wrench",
  D: "coin",
};

export const CATEGORY_GLYPH: Record<string, string> = {
  Recolectado: "leaf",
  Fabricado: "hammer",
  Comprado: "coin",
  Intercambiado: "swap",
};

export const RULE_GLYPHS = ["coin", "leaf", "clock", "stairs", "hammer"] as const;

export function skillGlyph(skill: Skill) {
  return SKILL_GLYPH[skill.name] ?? PILLAR_GLYPH[skill.pillar];
}

export function isLocked(skill: Skill, skills: Skill[]) {
  return skill.prerequisiteIds.some((id) => (skills.find((item) => item.id === id)?.level ?? 0) < 1);
}

export function skillState(skill: Skill, skills: Skill[]) {
  if (isLocked(skill, skills)) return "locked" as const;
  if (skill.level > 0) return "leveled" as const;
  return "available" as const;
}

export function totalXp(state: GameState) {
  return state.skills.reduce((sum, skill) => sum + skill.level, 0);
}

export function maxXp(state: GameState) {
  return Math.max(state.skills.length * 4, 1);
}

export function characterLevel(state: GameState) {
  return Math.floor(totalXp(state) / 4);
}

export function eraShort(name: string) {
  const match = name.match(/Era\s*(\d+)/i);
  if (match) return `E${match[1]}`;
  return name.slice(0, 10);
}

export function centsFromEuros(value: string) {
  const n = Number(value.replace(",", "."));
  if (!Number.isFinite(n)) return 0;
  return Math.round(n * 100);
}

export async function api(path: string, init?: RequestInit) {
  const response = await fetch(path, {
    ...init,
    headers: {
      ...(init?.body instanceof FormData ? {} : { "content-type": "application/json" }),
      ...(init?.headers ?? {}),
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "No se pudo completar la acción.");
  return data;
}
