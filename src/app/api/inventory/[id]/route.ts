import { deleteItem, updateItem } from "@/lib/game";
import { asInt, asNumber, asOptionalInt, asString, handleRouteError, json, readJson } from "@/lib/http";
import { ownerWrite } from "@/lib/owner";
import { CATEGORIES, type Category } from "@/lib/types";

export const dynamic = "force-dynamic";

function categoryOf(value: unknown): Category {
  const id = asString(value, 20, "categoría", true);
  if (!(CATEGORIES as readonly string[]).includes(id)) throw new Error("categoría");
  return id as Category;
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const denied = await ownerWrite(request);
    if (denied) return denied;
    const id = asInt(Number((await context.params).id), "objeto", 1, 1_000_000);
    const body = await readJson<Record<string, unknown>>(request);
    const cost = body.costCents == null || body.costCents === "" ? 0 : Number(body.costCents);
    if (!Number.isInteger(cost) || cost < 0 || cost > 100_000_000) throw new Error("coste");
    await updateItem(id, {
      name: asString(body.name, 80, "nombre", true),
      quantity: asNumber(body.quantity ?? 1, "cantidad", 0, 100000),
      category: categoryOf(body.category),
      icon: asString(body.icon, 8, "icono"),
      photoId: asOptionalInt(body.photoId, "foto", 1, 1_000_000),
      skillId: asOptionalInt(body.skillId, "habilidad", 1, 1_000_000),
      costCents: cost,
      notes: asString(body.notes, 500, "notas"),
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
    const id = asInt(Number((await context.params).id), "objeto", 1, 1_000_000);
    await deleteItem(id);
    return json({ ok: true });
  } catch (err) {
    return handleRouteError(err);
  }
}
