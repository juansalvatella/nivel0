export const LEVELS = [
  { level: 0, name: "Por aprender" },
  { level: 1, name: "Decorativo" },
  { level: 2, name: "Funcional" },
  { level: 3, name: "Vendible" },
  { level: 4, name: "Premium" },
] as const;

export const PILLARS = [
  { id: "A", name: "Producción biológica", blurb: "Lo que crece, se cocina y se guarda." },
  { id: "B", name: "Transformación de materiales", blurb: "Barro, fuego, metal, madera y cuero." },
  { id: "C", name: "Habilidades técnicas", blurb: "Oficio de taller, preciso y útil." },
  { id: "D", name: "Monetización y mercado", blurb: "Vender, trocar, encargar y contar el proceso." },
] as const;

export const CATEGORIES = ["Recolectado", "Fabricado", "Comprado", "Intercambiado"] as const;

export type PillarId = string;
export type Category = (typeof CATEGORIES)[number];

export type Pillar = {
  id: string;
  name: string;
  blurb: string;
  sortOrder: number;
};

export type Era = {
  id: number;
  name: string;
  sortOrder: number;
};

export type Skill = {
  id: number;
  name: string;
  pillar: PillarId;
  eraId: number | null;
  description: string;
  level: number;
  level1: string;
  level2: string;
  level3: string;
  level4: string;
  sortOrder: number;
  prerequisiteIds: number[];
};

export type InventoryItem = {
  id: number;
  name: string;
  quantity: number;
  category: Category;
  icon: string;
  photoId: number | null;
  skillId: number | null;
  costCents: number;
  notes: string;
};

export type InventorySnapshotItem = {
  name: string;
  quantity: number;
  category: string;
  icon: string;
};

export type WalletEntry = {
  id: number;
  direction: "in" | "out";
  kind: string;
  amountCents: number;
  balanceAfterCents: number;
  title: string;
  notes: string;
  itemId: number | null;
  episodeId: number | null;
  youtubeUrl: string;
  createdAt: string;
};

export type ActivityEntry = {
  id: number;
  kind: string;
  title: string;
  detail: string;
  skillId: number | null;
  episodeId: number | null;
  youtubeUrl: string;
  amountCents: number | null;
  createdAt: string;
};

export type Episode = {
  id: number;
  number: number;
  title: string;
  date: string;
  youtubeUrl: string;
  skillId: number | null;
  targetLevel: number | null;
  startingInventory: InventorySnapshotItem[];
  startingNotes: string;
  process: string;
  failures: string;
  result: string;
  leveledUp: boolean;
  levelApplied: boolean;
  sold: boolean;
  saleCents: number;
  saleApplied: boolean;
  endingInventory: InventorySnapshotItem[];
  endingNotes: string;
  draft: boolean;
};

export type Trophy = {
  id: number;
  title: string;
  description: string;
  unlocked: boolean;
  unlockedAt: string | null;
  sortOrder: number;
};

export type Rule = {
  id: number;
  body: string;
  sortOrder: number;
};

export type GameState = {
  characterName: string;
  channelName: string;
  walletCents: number;
  pillars: Pillar[];
  eras: Era[];
  skills: Skill[];
  inventory: InventoryItem[];
  wallet: WalletEntry[];
  activity: ActivityEntry[];
  episodes: Episode[];
  trophies: Trophy[];
  rules: Rule[];
  stats: {
    soldCents: number;
    boughtCents: number;
    craftedCount: number;
  };
};

export type SessionInfo = {
  owner: boolean;
  editingAvailable: boolean;
};
