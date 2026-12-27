import { loginWithGoogle } from "@/lib/mobileAuth";
import { handleRouteError, json, readJson } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await readJson<{ idToken?: string }>(request);
    const result = await loginWithGoogle(typeof body.idToken === "string" ? body.idToken : "");
    return json(result);
  } catch (err) {
    return handleRouteError(err);
  }
}
