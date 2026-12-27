import { loadPhoto } from "@/lib/game";
import { asInt, error, handleRouteError } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const id = asInt(Number((await context.params).id), "foto", 1, 1_000_000);
    const photo = await loadPhoto(id);
    if (!photo) return error("Foto no encontrada.", 404);
    const bytes = Buffer.from(photo.bytes);
    return new Response(bytes, {
      headers: {
        "content-type": photo.mime,
        "cache-control": "public, max-age=3600",
        "x-content-type-options": "nosniff",
      },
    });
  } catch (err) {
    return handleRouteError(err);
  }
}
