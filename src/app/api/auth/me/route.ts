import { isOwner } from "@/lib/auth";
import { bearerToken, googleSignInEnabled, verifyAppSession } from "@/lib/mobileAuth";
import { error, handleRouteError, json } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const token = bearerToken(request);
    if (!token) return error("Sesión inválida.", 401);
    const user = await verifyAppSession(token);
    if (!user) return error("Sesión inválida.", 401);
    return json({ user, owner: await isOwner(request), google: googleSignInEnabled() });
  } catch (err) {
    return handleRouteError(err);
  }
}
