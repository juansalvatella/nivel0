import { parseEpisode } from "@/lib/episodeInput";
import { createEpisode, snapshotInventory } from "@/lib/game";
import { handleRouteError, json, readJson } from "@/lib/http";
import { ownerWrite } from "@/lib/owner";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const denied = await ownerWrite(request);
    if (denied) return denied;
    return json({ snapshot: await snapshotInventory() });
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(request: Request) {
  try {
    const denied = await ownerWrite(request);
    if (denied) return denied;
    const body = await readJson<Record<string, unknown>>(request);
    const id = await createEpisode(parseEpisode(body));
    return json({ id });
  } catch (err) {
    return handleRouteError(err);
  }
}
