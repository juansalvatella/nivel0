import { sql, withTransaction, type SqlClient } from "./db";
import { HttpError } from "./http";
import type {
  ActivityEntry,
  Category,
  Episode,
  Era,
  GameState,
  InventoryItem,
  InventorySnapshotItem,
  Pillar,
  PillarId,
  Rule,
  Skill,
  Trophy,
  WalletEntry,
} from "./types";
import { CATEGORIES, PILLARS } from "./types";

type Row = Record<string, unknown>;

function num(value: unknown) {
  return typeof value === "number" ? value : Number(value);
}

function str(value: unknown) {
  return value == null ? "" : String(value);
}

function iso(value: unknown) {
  if (value instanceof Date) return value.toISOString();
  return String(value);
}

function dateOnly(value: unknown) {
  if (!value) return null;
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).slice(0, 10);
}

function asPillar(value: unknown): PillarId {
  const id = str(value).trim();
  return id || "A";
}

function fallbackPillars(): Pillar[] {
  return PILLARS.map((pillar, index) => ({
    id: pillar.id,
    name: pillar.name,
    blurb: pillar.blurb,
    sortOrder: index,
  }));
}

export async function loadPillars(): Promise<Pillar[]> {
  try {
    const rows = await sql<Row>("select id, name, blurb, sort_order from pillars order by sort_order, id");
    if (rows.length === 0) return fallbackPillars();
    return rows.map(
      (row): Pillar => ({
        id: str(row.id),
        name: str(row.name),
        blurb: str(row.blurb),
        sortOrder: num(row.sort_order),
      }),
    );
  } catch {
    return fallbackPillars();
  }
}

export async function assertPillar(id: string) {
  const pillars = await loadPillars();
  if (!pillars.some((pillar) => pillar.id === id)) throw new HttpError("Ese pilar no existe.", 400);
  return id;
}

function asCategory(value: unknown): Category {
  const id = str(value);
  if ((CATEGORIES as readonly string[]).includes(id)) return id as Category;
  return "Recolectado";
}

function parseSnapshot(value: unknown): InventorySnapshotItem[] {
  const raw = typeof value === "string" ? JSON.parse(value) : value;
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, 80).map((item) => {
    const row = item as Record<string, unknown>;
    return {
      name: str(row.name).slice(0, 80),
      quantity: Number(row.quantity) || 0,
      category: str(row.category).slice(0, 40),
      icon: str(row.icon).slice(0, 8),
    };
  });
}

async function walletCents(tx: SqlClient | null = null) {
  const q = tx ? tx.query.bind(tx) : sql;
  const rows = await q<{ value: string }>("select value from settings where key = 'wallet_cents'");
  return Number(rows[0]?.value ?? 0);
}

async function setWallet(tx: SqlClient, cents: number) {
  if (cents < 0) throw new HttpError("El monedero no puede bajar de 0 €.", 400);
  await tx.query("update settings set value = $1 where key = 'wallet_cents'", [String(cents)]);
}

async function logActivity(
  tx: SqlClient,
  entry: {
    kind: string;
    title: string;
    detail?: string;
    skillId?: number | null;
    episodeId?: number | null;
    youtubeUrl?: string;
    amountCents?: number | null;
  },
) {
  await tx.query(
    `insert into activity (kind, title, detail, skill_id, episode_id, youtube_url, amount_cents)
     values ($1, $2, $3, $4, $5, $6, $7)`,
    [
      entry.kind,
      entry.title,
      entry.detail ?? "",
      entry.skillId ?? null,
      entry.episodeId ?? null,
      entry.youtubeUrl ?? "",
      entry.amountCents ?? null,
    ],
  );
}

export async function applyWallet(
  tx: SqlClient,
  input: {
    direction: "in" | "out";
    kind: string;
    amountCents: number;
    title: string;
    notes?: string;
    itemId?: number | null;
    episodeId?: number | null;
    youtubeUrl?: string;
  },
) {
  if (input.amountCents <= 0) throw new HttpError("El importe tiene que ser mayor que 0.", 400);
  const current = await walletCents(tx);
  const next = input.direction === "in" ? current + input.amountCents : current - input.amountCents;
  if (next < 0) throw new HttpError("El monedero no puede bajar de 0 €. Solo se gasta lo ganado con las habilidades.", 400);
  await setWallet(tx, next);
  await tx.query(
    `insert into wallet_entries
      (direction, kind, amount_cents, balance_after_cents, title, notes, item_id, episode_id, youtube_url)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
    [
      input.direction,
      input.kind,
      input.amountCents,
      next,
      input.title,
      input.notes ?? "",
      input.itemId ?? null,
      input.episodeId ?? null,
      input.youtubeUrl ?? "",
    ],
  );
  return next;
}

export async function snapshotInventory(tx?: SqlClient): Promise<InventorySnapshotItem[]> {
  const q = tx ? tx.query.bind(tx) : sql;
  const rows = await q<Row>(
    "select name, quantity, category, icon from inventory_items where quantity > 0 order by name, id",
  );
  return rows.map((row) => ({
    name: str(row.name),
    quantity: num(row.quantity),
    category: str(row.category),
    icon: str(row.icon),
  }));
}

export async function loadState(): Promise<GameState> {
  const [
    settings,
    pillars,
    eras,
    skills,
    prereqs,
    inventory,
    wallet,
    activity,
    episodes,
    trophies,
    rules,
    sold,
    bought,
    crafted,
  ] = await Promise.all([
    sql<Row>("select key, value from settings"),
    loadPillars(),
    sql<Row>("select id, name, sort_order from eras order by sort_order, id"),
    sql<Row>("select * from skills order by sort_order, id"),
    sql<Row>("select skill_id, requires_id from skill_prerequisites"),
    sql<Row>("select * from inventory_items where quantity > 0 order by category, name, id"),
    sql<Row>("select * from wallet_entries order by created_at desc, id desc limit 300"),
    sql<Row>("select * from activity order by created_at desc, id desc limit 300"),
    sql<Row>("select * from episodes order by number, id"),
    sql<Row>("select * from trophies order by sort_order, id"),
    sql<Row>("select * from rules order by sort_order, id"),
    sql<Row>("select coalesce(sum(amount_cents), 0) as total from wallet_entries where direction = 'in' and kind = 'sale'"),
    sql<Row>("select coalesce(sum(amount_cents), 0) as total from wallet_entries where direction = 'out' and kind = 'purchase'"),
    sql<Row>("select coalesce(sum(amount_cents), 0) as total from activity where kind = 'craft'"),
  ]);

  const setting = Object.fromEntries(settings.map((row) => [str(row.key), str(row.value)]));
  const prereqMap = new Map<number, number[]>();
  for (const row of prereqs) {
    const skillId = num(row.skill_id);
    const list = prereqMap.get(skillId) ?? [];
    list.push(num(row.requires_id));
    prereqMap.set(skillId, list);
  }

  return {
    characterName: setting.channel_name || "Nivel 0",
    channelName: setting.channel_name || "Nivel 0",
    walletCents: Number(setting.wallet_cents ?? 0),
    pillars,
    eras: eras.map(
      (row): Era => ({
        id: num(row.id),
        name: str(row.name),
        sortOrder: num(row.sort_order),
      }),
    ),
    skills: skills.map(
      (row): Skill => ({
        id: num(row.id),
        name: str(row.name),
        pillar: asPillar(row.pillar),
        eraId: row.era_id == null ? null : num(row.era_id),
        description: str(row.description),
        level: num(row.level),
        level1: str(row.level_1),
        level2: str(row.level_2),
        level3: str(row.level_3),
        level4: str(row.level_4),
        sortOrder: num(row.sort_order),
        prerequisiteIds: prereqMap.get(num(row.id)) ?? [],
      }),
    ),
    inventory: inventory.map(
      (row): InventoryItem => ({
        id: num(row.id),
        name: str(row.name),
        quantity: num(row.quantity),
        category: asCategory(row.category),
        icon: str(row.icon),
        photoId: row.photo_id == null ? null : num(row.photo_id),
        skillId: row.skill_id == null ? null : num(row.skill_id),
        costCents: num(row.cost_cents),
        notes: str(row.notes),
      }),
    ),
    wallet: wallet.map(
      (row): WalletEntry => ({
        id: num(row.id),
        direction: row.direction === "out" ? "out" : "in",
        kind: str(row.kind),
        amountCents: num(row.amount_cents),
        balanceAfterCents: num(row.balance_after_cents),
        title: str(row.title),
        notes: str(row.notes),
        itemId: row.item_id == null ? null : num(row.item_id),
        episodeId: row.episode_id == null ? null : num(row.episode_id),
        youtubeUrl: str(row.youtube_url),
        createdAt: iso(row.created_at),
      }),
    ),
    activity: activity.map(
      (row): ActivityEntry => ({
        id: num(row.id),
        kind: str(row.kind),
        title: str(row.title),
        detail: str(row.detail),
        skillId: row.skill_id == null ? null : num(row.skill_id),
        episodeId: row.episode_id == null ? null : num(row.episode_id),
        youtubeUrl: str(row.youtube_url),
        amountCents: row.amount_cents == null ? null : num(row.amount_cents),
        createdAt: iso(row.created_at),
      }),
    ),
    episodes: episodes.map(
      (row): Episode => ({
        id: num(row.id),
        number: num(row.number),
        title: str(row.title),
        date: dateOnly(row.episode_date) ?? "",
        youtubeUrl: str(row.youtube_url),
        skillId: row.skill_id == null ? null : num(row.skill_id),
        targetLevel: row.target_level == null ? null : num(row.target_level),
        startingInventory: parseSnapshot(row.starting_inventory),
        startingNotes: str(row.starting_notes),
        process: str(row.process),
        failures: str(row.failures),
        result: str(row.result),
        leveledUp: Boolean(row.leveled_up),
        levelApplied: Boolean(row.level_applied),
        sold: Boolean(row.sold),
        saleCents: num(row.sale_cents),
        saleApplied: Boolean(row.sale_applied),
        endingInventory: parseSnapshot(row.ending_inventory),
        endingNotes: str(row.ending_notes),
        draft: Boolean(row.draft),
      }),
    ),
    trophies: trophies.map(
      (row): Trophy => ({
        id: num(row.id),
        title: str(row.title),
        description: str(row.description),
        unlocked: Boolean(row.unlocked),
        unlockedAt: dateOnly(row.unlocked_at),
        sortOrder: num(row.sort_order),
      }),
    ),
    rules: rules.map(
      (row): Rule => ({
        id: num(row.id),
        body: str(row.body),
        sortOrder: num(row.sort_order),
      }),
    ),
    stats: {
      soldCents: num(sold[0]?.total ?? 0),
      boughtCents: num(bought[0]?.total ?? 0),
      craftedCount: num(crafted[0]?.total ?? 0),
    },
  };
}

export async function createSkill(input: {
  name: string;
  pillar: PillarId;
  eraId: number | null;
  description: string;
  level1: string;
  level2: string;
  level3: string;
  level4: string;
  prerequisiteIds: number[];
}) {
  await assertPillar(input.pillar);
  return withTransaction(async (tx) => {
    const order = await tx.query<{ n: string }>("select coalesce(max(sort_order), -1) + 1 as n from skills");
    const rows = await tx.query<{ id: number }>(
      `insert into skills (name, pillar, era_id, description, level, level_1, level_2, level_3, level_4, sort_order)
       values ($1, $2, $3, $4, 0, $5, $6, $7, $8, $9) returning id`,
      [
        input.name,
        input.pillar,
        input.eraId,
        input.description,
        input.level1,
        input.level2,
        input.level3,
        input.level4,
        Number(order[0]?.n ?? 0),
      ],
    );
    const id = num(rows[0].id);
    await replacePrereqs(tx, id, input.prerequisiteIds);
    return id;
  });
}

export async function updateSkill(
  id: number,
  input: {
    name: string;
    pillar: PillarId;
    eraId: number | null;
    description: string;
    level: number;
    level1: string;
    level2: string;
    level3: string;
    level4: string;
    prerequisiteIds: number[];
    youtubeUrl?: string;
  },
) {
  await assertPillar(input.pillar);
  await withTransaction(async (tx) => {
    const current = await tx.query<Row>("select id, name, level from skills where id = $1", [id]);
    if (!current[0]) throw new HttpError("Esa habilidad no existe.", 404);
    await tx.query(
      `update skills set name = $2, pillar = $3, era_id = $4, description = $5, level = $6,
        level_1 = $7, level_2 = $8, level_3 = $9, level_4 = $10 where id = $1`,
      [
        id,
        input.name,
        input.pillar,
        input.eraId,
        input.description,
        input.level,
        input.level1,
        input.level2,
        input.level3,
        input.level4,
      ],
    );
    await replacePrereqs(tx, id, input.prerequisiteIds);
    const previous = num(current[0].level);
    if (previous !== input.level) {
      await logActivity(tx, {
        kind: "level_up",
        title: `${input.name}: nivel ${previous} → ${input.level}`,
        detail: `Nivel ${input.level}`,
        skillId: id,
        youtubeUrl: input.youtubeUrl ?? "",
      });
    }
  });
}

export async function deleteSkill(id: number) {
  await sql("delete from skills where id = $1", [id]);
}

export async function reorderSkills(ids: number[]) {
  await withTransaction(async (tx) => {
    for (let i = 0; i < ids.length; i += 1) {
      await tx.query("update skills set sort_order = $2 where id = $1", [ids[i], i]);
    }
  });
}

async function replacePrereqs(tx: SqlClient, skillId: number, prerequisiteIds: number[]) {
  const unique = [...new Set(prerequisiteIds.filter((id) => id !== skillId))];
  await tx.query("delete from skill_prerequisites where skill_id = $1", [skillId]);
  for (const requiresId of unique) {
    const exists = await tx.query("select id from skills where id = $1", [requiresId]);
    if (!exists[0]) throw new HttpError("Un prerrequisito no existe.", 400);
    await tx.query("insert into skill_prerequisites (skill_id, requires_id) values ($1, $2)", [skillId, requiresId]);
  }
  await assertNoPrerequisiteCycle(tx, skillId);
}

async function assertNoPrerequisiteCycle(tx: SqlClient, startId: number) {
  const rows = await tx.query<{ skill_id: number; requires_id: number }>(
    "select skill_id, requires_id from skill_prerequisites",
  );
  const edges = new Map<number, number[]>();
  for (const row of rows) {
    const list = edges.get(num(row.skill_id)) ?? [];
    list.push(num(row.requires_id));
    edges.set(num(row.skill_id), list);
  }
  const seen = new Set<number>();
  const stack = [...(edges.get(startId) ?? [])];
  while (stack.length) {
    const current = stack.pop() as number;
    if (current === startId) throw new HttpError("Los prerrequisitos forman un ciclo.", 400);
    if (seen.has(current)) continue;
    seen.add(current);
    stack.push(...(edges.get(current) ?? []));
  }
}

function nextPillarId(existing: string[]) {
  const used = new Set(existing);
  for (let code = 65; code <= 90; code += 1) {
    const id = String.fromCharCode(code);
    if (!used.has(id)) return id;
  }
  for (let n = 1; n < 1000; n += 1) {
    const id = `P${n}`;
    if (!used.has(id)) return id;
  }
  throw new HttpError("No caben más pilares.", 400);
}

export async function createPillar(name: string, blurb: string) {
  const pillars = await loadPillars();
  const id = nextPillarId(pillars.map((pillar) => pillar.id));
  const order = pillars.reduce((max, pillar) => Math.max(max, pillar.sortOrder), -1) + 1;
  await sql("insert into pillars (id, name, blurb, sort_order) values ($1, $2, $3, $4)", [id, name, blurb, order]);
  return id;
}

export async function updatePillar(id: string, name: string, blurb: string) {
  const rows = await sql("update pillars set name = $2, blurb = $3 where id = $1 returning id", [id, name, blurb]);
  if (!rows[0]) throw new HttpError("Ese pilar no existe.", 404);
}

export async function deletePillar(id: string) {
  const used = await sql("select id from skills where pillar = $1 limit 1", [id]);
  if (used[0]) throw new HttpError("Ese pilar todavía tiene habilidades.", 400);
  const remaining = await sql<{ n: string }>("select count(*)::text as n from pillars");
  if (Number(remaining[0]?.n ?? 0) <= 1) throw new HttpError("Tiene que quedar al menos un pilar.", 400);
  const rows = await sql("delete from pillars where id = $1 returning id", [id]);
  if (!rows[0]) throw new HttpError("Ese pilar no existe.", 404);
}

export async function reorderPillars(ids: string[]) {
  await withTransaction(async (tx) => {
    for (let i = 0; i < ids.length; i += 1) {
      await tx.query("update pillars set sort_order = $2 where id = $1", [ids[i], i]);
    }
  });
}

export async function createEra(name: string) {
  const order = await sql<{ n: string }>("select coalesce(max(sort_order), -1) + 1 as n from eras");
  const rows = await sql<{ id: number }>("insert into eras (name, sort_order) values ($1, $2) returning id", [
    name,
    Number(order[0]?.n ?? 0),
  ]);
  return num(rows[0].id);
}

export async function updateEra(id: number, name: string) {
  const rows = await sql("update eras set name = $2 where id = $1 returning id", [id, name]);
  if (!rows[0]) throw new HttpError("Esa era no existe.", 404);
}

export async function deleteEra(id: number) {
  await sql("delete from eras where id = $1", [id]);
}

export async function reorderEras(ids: number[]) {
  await withTransaction(async (tx) => {
    for (let i = 0; i < ids.length; i += 1) {
      await tx.query("update eras set sort_order = $2 where id = $1", [ids[i], i]);
    }
  });
}

export async function createItem(input: {
  name: string;
  quantity: number;
  category: Category;
  icon: string;
  photoId: number | null;
  skillId: number | null;
  costCents: number;
  notes: string;
  youtubeUrl: string;
}) {
  return withTransaction(async (tx) => {
    const totalCost = input.category === "Comprado" ? Math.round(input.costCents * input.quantity) : 0;
    const rows = await tx.query<{ id: number }>(
      `insert into inventory_items (name, quantity, category, icon, photo_id, skill_id, cost_cents, notes)
       values ($1, $2, $3, $4, $5, $6, $7, $8) returning id`,
      [
        input.name,
        input.quantity,
        input.category,
        input.icon,
        input.photoId,
        input.skillId,
        input.category === "Recolectado" ? 0 : input.costCents,
        input.notes,
      ],
    );
    const id = num(rows[0].id);
    if (input.category === "Comprado" && totalCost > 0) {
      await applyWallet(tx, {
        direction: "out",
        kind: "purchase",
        amountCents: totalCost,
        title: `Compra: ${input.name}`,
        notes: input.notes,
        itemId: id,
        youtubeUrl: input.youtubeUrl,
      });
    }
    if (input.category === "Fabricado") {
      await logActivity(tx, {
        kind: "craft",
        title: `Fabricado: ${input.name}`,
        detail: `Cantidad ${input.quantity}`,
        skillId: input.skillId,
        youtubeUrl: input.youtubeUrl,
        amountCents: Math.round(input.quantity),
      });
    } else if (input.category === "Comprado") {
      await logActivity(tx, {
        kind: "purchase",
        title: `Compra: ${input.name}`,
        detail: input.notes,
        skillId: input.skillId,
        youtubeUrl: input.youtubeUrl,
        amountCents: totalCost,
      });
    } else {
      await logActivity(tx, {
        kind: input.category === "Intercambiado" ? "trade" : "gather",
        title: `${input.category}: ${input.name}`,
        detail: input.notes,
        skillId: input.skillId,
        youtubeUrl: input.youtubeUrl,
      });
    }
    return id;
  });
}

export async function updateItem(
  id: number,
  input: {
    name: string;
    quantity: number;
    category: Category;
    icon: string;
    photoId: number | null;
    skillId: number | null;
    costCents: number;
    notes: string;
  },
) {
  const rows = await sql(
    `update inventory_items set name = $2, quantity = $3, category = $4, icon = $5, photo_id = $6,
      skill_id = $7, cost_cents = $8, notes = $9, updated_at = now()
     where id = $1 returning id`,
    [
      id,
      input.name,
      input.quantity,
      input.category,
      input.icon,
      input.photoId,
      input.skillId,
      input.category === "Recolectado" ? 0 : input.costCents,
      input.notes,
    ],
  );
  if (!rows[0]) throw new HttpError("Ese objeto no existe.", 404);
}

export async function deleteItem(id: number) {
  await sql("delete from inventory_items where id = $1", [id]);
}

async function takeQuantity(tx: SqlClient, id: number, quantity: number) {
  const rows = await tx.query<Row>("select * from inventory_items where id = $1 for update", [id]);
  const item = rows[0];
  if (!item) throw new HttpError("Ese objeto no existe.", 404);
  const current = num(item.quantity);
  if (quantity <= 0 || quantity > current) throw new HttpError("La cantidad no es válida.", 400);
  const left = Math.round((current - quantity) * 100) / 100;
  if (left <= 0) {
    await tx.query("update inventory_items set quantity = 0, updated_at = now() where id = $1", [id]);
  } else {
    await tx.query("update inventory_items set quantity = $2, updated_at = now() where id = $1", [id, left]);
  }
  return item;
}

export async function consumeItem(id: number, quantity: number, notes: string) {
  await withTransaction(async (tx) => {
    const item = await takeQuantity(tx, id, quantity);
    await logActivity(tx, {
      kind: "consume",
      title: `Consumido: ${str(item.name)}`,
      detail: notes || `Cantidad ${quantity}`,
      skillId: item.skill_id == null ? null : num(item.skill_id),
    });
  });
}

export async function sellItem(
  id: number,
  quantity: number,
  saleCents: number,
  notes: string,
  youtubeUrl: string,
) {
  await withTransaction(async (tx) => {
    const item = await takeQuantity(tx, id, quantity);
    await applyWallet(tx, {
      direction: "in",
      kind: "sale",
      amountCents: saleCents,
      title: `Venta: ${str(item.name)}`,
      notes,
      itemId: id,
      youtubeUrl,
    });
    await logActivity(tx, {
      kind: "sale",
      title: `Venta: ${str(item.name)}`,
      detail: notes,
      skillId: item.skill_id == null ? null : num(item.skill_id),
      youtubeUrl,
      amountCents: saleCents,
    });
  });
}

export async function tradeItem(input: {
  id: number;
  quantity: number;
  receivedName: string;
  receivedQuantity: number;
  receivedIcon: string;
  moneyCents: number;
  notes: string;
  youtubeUrl: string;
}) {
  await withTransaction(async (tx) => {
    const item = await takeQuantity(tx, input.id, input.quantity);
    if (input.moneyCents > 0) {
      await applyWallet(tx, {
        direction: "in",
        kind: "trade",
        amountCents: input.moneyCents,
        title: `Trueque: ${str(item.name)}`,
        notes: input.notes,
        itemId: input.id,
        youtubeUrl: input.youtubeUrl,
      });
    } else if (input.moneyCents < 0) {
      await applyWallet(tx, {
        direction: "out",
        kind: "trade",
        amountCents: Math.abs(input.moneyCents),
        title: `Trueque: ${str(item.name)}`,
        notes: input.notes,
        itemId: input.id,
        youtubeUrl: input.youtubeUrl,
      });
    }
    if (input.receivedName) {
      await tx.query(
        `insert into inventory_items (name, quantity, category, icon, skill_id, cost_cents, notes)
         values ($1, $2, 'Intercambiado', $3, $4, 0, $5)`,
        [
          input.receivedName,
          input.receivedQuantity,
          input.receivedIcon,
          item.skill_id == null ? null : num(item.skill_id),
          input.notes,
        ],
      );
    }
    await logActivity(tx, {
      kind: "trade",
      title: `Trueque: ${str(item.name)}`,
      detail: input.receivedName ? `Recibido: ${input.receivedName}` : input.notes,
      skillId: item.skill_id == null ? null : num(item.skill_id),
      youtubeUrl: input.youtubeUrl,
      amountCents: input.moneyCents || null,
    });
  });
}

export async function saveRules(bodies: string[]) {
  await withTransaction(async (tx) => {
    await tx.query("delete from rules");
    for (let i = 0; i < bodies.length; i += 1) {
      await tx.query("insert into rules (body, sort_order) values ($1, $2)", [bodies[i], i]);
    }
  });
}

export async function createTrophy(title: string, description: string) {
  const order = await sql<{ n: string }>("select coalesce(max(sort_order), -1) + 1 as n from trophies");
  await sql("insert into trophies (title, description, sort_order) values ($1, $2, $3)", [
    title,
    description,
    Number(order[0]?.n ?? 0),
  ]);
}

export async function updateTrophy(
  id: number,
  input: { title: string; description: string; unlocked: boolean; unlockedAt: string | null },
) {
  const rows = await sql(
    `update trophies set title = $2, description = $3, unlocked = $4, unlocked_at = $5 where id = $1 returning id`,
    [id, input.title, input.description, input.unlocked, input.unlocked ? input.unlockedAt : null],
  );
  if (!rows[0]) throw new HttpError("Ese trofeo no existe.", 404);
}

export async function deleteTrophy(id: number) {
  await sql("delete from trophies where id = $1", [id]);
}

export async function reorderTrophies(ids: number[]) {
  await withTransaction(async (tx) => {
    for (let i = 0; i < ids.length; i += 1) {
      await tx.query("update trophies set sort_order = $2 where id = $1", [ids[i], i]);
    }
  });
}

type EpisodeInput = {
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
  sold: boolean;
  saleCents: number;
  endingInventory: InventorySnapshotItem[];
  endingNotes: string;
  applyLevel: boolean;
  applySale: boolean;
  draft: boolean;
};

async function applyEpisodeEffects(tx: SqlClient, episodeId: number, input: EpisodeInput, previous?: Row) {
  if (input.draft) return;
  if (input.applyLevel && input.leveledUp && input.skillId != null && input.targetLevel != null) {
    const already = previous ? Boolean(previous.level_applied) : false;
    if (!already) {
      const skill = await tx.query<Row>("select id, name, level from skills where id = $1", [input.skillId]);
      if (!skill[0]) throw new HttpError("La habilidad del episodio no existe.", 400);
      const from = num(skill[0].level);
      await tx.query("update skills set level = $2 where id = $1", [input.skillId, input.targetLevel]);
      await tx.query("update episodes set level_applied = true where id = $1", [episodeId]);
      await logActivity(tx, {
        kind: "level_up",
        title: `${str(skill[0].name)}: nivel ${from} → ${input.targetLevel}`,
        detail: `Episodio ${input.number}`,
        skillId: input.skillId,
        episodeId,
        youtubeUrl: input.youtubeUrl,
      });
    }
  }

  if (input.applySale && input.sold && input.saleCents > 0) {
    const already = previous ? Boolean(previous.sale_applied) : false;
    if (!already) {
      await applyWallet(tx, {
        direction: "in",
        kind: "sale",
        amountCents: input.saleCents,
        title: `Venta del episodio ${input.number}: ${input.title}`,
        episodeId,
        youtubeUrl: input.youtubeUrl,
      });
      await tx.query("update episodes set sale_applied = true where id = $1", [episodeId]);
      await logActivity(tx, {
        kind: "sale",
        title: `Venta del episodio ${input.number}`,
        detail: input.title,
        skillId: input.skillId,
        episodeId,
        youtubeUrl: input.youtubeUrl,
        amountCents: input.saleCents,
      });
    }
  }
}

export async function createEpisode(input: EpisodeInput) {
  return withTransaction(async (tx) => {
    const start = input.startingInventory.length ? input.startingInventory : await snapshotInventory(tx);
    const end = input.endingInventory.length ? input.endingInventory : await snapshotInventory(tx);
    const rows = await tx.query<{ id: number }>(
      `insert into episodes (
        number, title, episode_date, youtube_url, skill_id, target_level,
        starting_inventory, starting_notes, process, failures, result,
        leveled_up, sold, sale_cents, ending_inventory, ending_notes, draft
      ) values ($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9,$10,$11,$12,$13,$14,$15::jsonb,$16,$17)
      returning id`,
      [
        input.number,
        input.title,
        input.date,
        input.youtubeUrl,
        input.skillId,
        input.targetLevel,
        JSON.stringify(start),
        input.startingNotes,
        input.process,
        input.failures,
        input.result,
        input.leveledUp,
        input.sold,
        input.sold ? input.saleCents : 0,
        JSON.stringify(end),
        input.endingNotes,
        input.draft,
      ],
    );
    const id = num(rows[0].id);
    await logActivity(tx, {
      kind: "episode",
      title: `Episodio ${input.number}: ${input.title}`,
      skillId: input.skillId,
      episodeId: id,
      youtubeUrl: input.youtubeUrl,
    });
    await applyEpisodeEffects(tx, id, input);
    return id;
  });
}

export async function updateEpisode(id: number, input: EpisodeInput) {
  await withTransaction(async (tx) => {
    const current = await tx.query<Row>("select * from episodes where id = $1", [id]);
    if (!current[0]) throw new HttpError("Ese episodio no existe.", 404);
    await tx.query(
      `update episodes set
        number = $2, title = $3, episode_date = $4, youtube_url = $5, skill_id = $6, target_level = $7,
        starting_inventory = $8::jsonb, starting_notes = $9, process = $10, failures = $11, result = $12,
        leveled_up = $13, sold = $14, sale_cents = $15, ending_inventory = $16::jsonb, ending_notes = $17,
        draft = $18, updated_at = now()
       where id = $1`,
      [
        id,
        input.number,
        input.title,
        input.date,
        input.youtubeUrl,
        input.skillId,
        input.targetLevel,
        JSON.stringify(input.startingInventory),
        input.startingNotes,
        input.process,
        input.failures,
        input.result,
        input.leveledUp,
        input.sold,
        input.sold ? input.saleCents : 0,
        JSON.stringify(input.endingInventory),
        input.endingNotes,
        input.draft,
      ],
    );
    await applyEpisodeEffects(tx, id, input, current[0]);
  });
}

export async function deleteEpisode(id: number) {
  await sql("delete from episodes where id = $1", [id]);
}

export async function recordWalletMove(input: {
  direction: "in" | "out";
  kind: string;
  amountCents: number;
  title: string;
  notes: string;
  youtubeUrl: string;
}) {
  await withTransaction(async (tx) => {
    await applyWallet(tx, input);
    await logActivity(tx, {
      kind: input.kind,
      title: input.title,
      detail: input.notes,
      youtubeUrl: input.youtubeUrl,
      amountCents: input.direction === "in" ? input.amountCents : -input.amountCents,
    });
  });
}

export async function savePhoto(mime: string, bytes: Buffer) {
  const rows = await sql<{ id: number }>("insert into photos (mime, bytes) values ($1, $2) returning id", [mime, bytes]);
  return num(rows[0].id);
}

export async function loadPhoto(id: number) {
  const rows = await sql<{ mime: string; bytes: Buffer | Uint8Array }>(
    "select mime, bytes from photos where id = $1",
    [id],
  );
  return rows[0] ?? null;
}
