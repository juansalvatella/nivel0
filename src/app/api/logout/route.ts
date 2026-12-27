import { clearSessionCookie, logout } from "@/lib/auth";
import { assertBrowserWrite, handleRouteError, json } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const origin = assertBrowserWrite(request);
    if (origin) return origin;
    await logout(request);
    const response = json({ owner: false });
    response.headers.set("set-cookie", clearSessionCookie());
    return response;
  } catch (err) {
    return handleRouteError(err);
  }
}
