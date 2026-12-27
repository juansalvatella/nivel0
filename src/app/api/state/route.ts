import { loadState } from "@/lib/game";
import { handleRouteError, json } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return json(await loadState());
  } catch (err) {
    return handleRouteError(err);
  }
}
