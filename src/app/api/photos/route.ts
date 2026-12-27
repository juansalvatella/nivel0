import { savePhoto } from "@/lib/game";
import { error, handleRouteError, json } from "@/lib/http";
import { ownerWrite } from "@/lib/owner";

export const dynamic = "force-dynamic";

const MAX_BYTES = 400_000;

export async function POST(request: Request) {
  try {
    const denied = await ownerWrite(request);
    if (denied) return denied;
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return error("Falta la foto.", 400);
    if (file.size <= 0 || file.size > MAX_BYTES) return error("La foto tiene que pesar menos de 400 KB.", 400);
    const bytes = Buffer.from(await file.arrayBuffer());
    const mime = detectMime(bytes);
    if (!mime) return error("Solo se admiten fotos JPG, PNG o WebP.", 400);
    const id = await savePhoto(mime, bytes);
    return json({ id });
  } catch (err) {
    return handleRouteError(err);
  }
}

function detectMime(bytes: Buffer) {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return "image/png";
  }
  if (
    bytes.length >= 12 &&
    bytes.toString("ascii", 0, 4) === "RIFF" &&
    bytes.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "image/webp";
  }
  return null;
}
