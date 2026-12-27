import { loginWithApple } from "@/lib/mobileAuth";
import { handleRouteError, json, readJson } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await readJson<{ identityToken?: string; email?: string; fullName?: unknown }>(request);
    const result = await loginWithApple({
      identityToken: typeof body.identityToken === "string" ? body.identityToken : "",
      email: typeof body.email === "string" ? body.email : undefined,
      fullName: body.fullName,
    });
    return json(result);
  } catch (err) {
    return handleRouteError(err);
  }
}
