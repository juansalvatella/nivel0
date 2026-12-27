import { loadPlanning } from "@/lib/planning";
import { handleRouteError, json } from "@/lib/http";
import { ownerRead } from "@/lib/owner";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const denied = await ownerRead(request);
    if (denied) return denied;
    return json(await loadPlanning());
  } catch (err) {
    return handleRouteError(err);
  }
}
