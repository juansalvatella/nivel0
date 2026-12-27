import { createItem } from "@/lib/game";
import { asNumber, asOptionalInt, asString, handleRouteError, json, readJson } from "@/lib/http";
import { ownerWrite } from "@/lib/owner";
import { CATEGORIES, type Category } from "@/lib/types";
import { normalizeYoutubeUrl } from "@/lib/youtube";

export const dynamic = "force-dynamic";

function categoryOf(value: unknown): Category {
  const id = asString(value, 20, "categoría", true);
  if (!(CATEGORIES as readonly string[]).includes(id)) throw new Error("categoría");
  return id as Category;
}

export async function POST(request: Request) {
  try {
    const denied = await ownerWrite(request);
    if (denied) return denied;
    const body = await readJson<Record<string, unknown>>(request);
    const id = await createItem({
      name: asString(body.name, 80, "nombre", true),
      quantity: asNumber(body.quantity ?? 1, "cantidad", 0.01, 100000),
      category: categoryOf(body.category),
      icon: asString(body.icon, 8, "icono"),
      photoId: asOptionalInt(body.photoId, "foto", 1, 1_000_000),
      skillId: asOptionalInt(body.skillId, "habilidad", 1, 1_000_000),
      costCents: asIntCents(body.costCents),
      notes: asString(body.notes, 500, "notas"),
      youtubeUrl: normalizeYoutubeUrl(asString(body.youtubeUrl, 200, "vídeo")),
    });
    return json({ id });
  } catch (err) {
    return handleRouteError(err);
  }
}

function asIntCents(value: unknown) {
  if (value == null || value === "") return 0;
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isInteger(n) || n < 0 || n > 100_000_000) throw new Error("coste");
  return n;
}
