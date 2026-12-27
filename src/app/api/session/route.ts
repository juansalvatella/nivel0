import { editingAvailable, isOwner } from "@/lib/auth";
import { handleRouteError, json } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    return json({
      owner: await isOwner(request),
      editingAvailable: await editingAvailable(),
    });
  } catch (err) {
    return handleRouteError(err);
  }
}
