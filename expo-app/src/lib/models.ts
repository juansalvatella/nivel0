export type Pillar = {
  id: string;
  name: string;
  blurb: string;
  sortOrder: number;
};

export type Skill = {
  id: number;
  name: string;
  pillar: string;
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
  category: string;
  icon: string;
  photoId: number | null;
  skillId: number | null;
  costCents: number;
  notes: string;
};

export type Episode = {
  id: number;
  number: number;
  title: string;
  date: string;
  youtubeUrl: string;
  skillId: number | null;
  targetLevel: number | null;
  startingNotes: string;
  process: string;
  failures: string;
  result: string;
  leveledUp: boolean;
  sold: boolean;
  saleCents: number;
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

export type GameState = {
  channelName: string;
  walletCents: number;
  pillars: Pillar[];
  eras: { id: number; name: string; sortOrder: number }[];
  skills: Skill[];
  inventory: InventoryItem[];
  wallet: { id: number; direction: "in" | "out"; title: string; amountCents: number; createdAt: string }[];
  activity: { id: number; title: string; createdAt: string; amountCents: number | null }[];
  episodes: Episode[];
  trophies: Trophy[];
  rules: { id: number; body: string }[];
  stats: { soldCents: number; boughtCents: number; craftedCount: number };
};

export type SessionUser = { email: string; name: string; provider: "apple" | "google" };
export type Session = { token: string; user: SessionUser };

export type SkillPlan = {
  skillId: number;
  tools: string;
  materials: string;
  episodeIdeas: string;
  notes: string;
};

export type PlanningNote = {
  id: number;
  body: string;
  skillId: number | null;
  sortOrder: number;
};

export type PlanningStep = {
  id: number;
  title: string;
  notes: string;
  skillId: number | null;
  done: boolean;
  sortOrder: number;
};

export type PlanningState = {
  skillPlans: SkillPlan[];
  notes: PlanningNote[];
  steps: PlanningStep[];
};

export const LEVELS = [
  { level: 0, name: "Por aprender" },
  { level: 1, name: "Decorativo" },
  { level: 2, name: "Funcional" },
  { level: 3, name: "Vendible" },
  { level: 4, name: "Premium" },
] as const;

export const EMPTY_PLANNING: PlanningState = { skillPlans: [], notes: [], steps: [] };
