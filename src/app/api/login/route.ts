import { login, sessionCookie } from "@/lib/auth";
import { assertBrowserWrite, error, handleRouteError, json, readJson } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const origin = assertBrowserWrite(request);
    if (origin) return origin;
    const body = await readJson<{ password?: string }>(request);
    const password = typeof body.password === "string" ? body.password : "";
    if (!password || password.length > 200) return error("Contraseña incorrecta.", 401);
    const result = await login(password);
    if (!result.ok) return error(result.message, result.status);
    const response = json({ owner: true });
    response.headers.set("set-cookie", sessionCookie(result.token, result.expires));
    return response;
  } catch (err) {
    return handleRouteError(err);
  }
}
