import type { Skill } from "./models";

export const SKILL_SYMBOL: Record<string, string> = {
  Jardinería: "leaf.fill",
  "Agricultura básica": "camera.macro",
  Fermentación: "drop.fill",
  Cocina: "fork.knife",
  Conservación: "shippingbox.fill",
  Cerámica: "cup.and.saucer.fill",
  "Gestión del fuego": "flame.fill",
  Metalurgia: "cube.fill",
  Herrería: "hammer.fill",
  Carpintería: "wrench.and.screwdriver.fill",
  Cuero: "bag.fill",
  "Lockpicking (legal)": "lock.open.fill",
  Afilado: "scissors",
  Reparación: "wrench.fill",
  "Electrónica básica": "cpu.fill",
  "Venta directa": "tag.fill",
  Trueque: "arrow.left.arrow.right",
  Encargos: "doc.text.fill",
  "Contenido digital": "play.rectangle.fill",
};

export const PILLAR_SYMBOL: Record<string, string> = {
  A: "leaf.fill",
  B: "flame.fill",
  C: "wrench.fill",
  D: "coloncurrencysign.circle.fill",
};

export function skillSymbol(skill: Skill) {
  return SKILL_SYMBOL[skill.name] ?? PILLAR_SYMBOL[skill.pillar] ?? "circle.fill";
}

export function skillName(skills: Skill[], id: number) {
  return skills.find((skill) => skill.id === id)?.name ?? `#${id}`;
}

export function isLocked(skill: Skill, skills: Skill[]) {
  return skill.prerequisiteIds.some((id) => (skills.find((item) => item.id === id)?.level ?? 0) < 1);
}

export function skillState(skill: Skill, skills: Skill[]) {
  if (isLocked(skill, skills)) return "locked" as const;
  if (skill.level > 0) return "leveled" as const;
  return "available" as const;
}
