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
};

export type GameState = {
  channelName: string;
  walletCents: number;
  eras: { id: number; name: string }[];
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
