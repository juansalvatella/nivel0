import { requireOwner } from "./auth";
import { assertBrowserWrite, error, handleRouteError } from "./http";

export async function ownerWrite(request: Request) {
  const bearer = request.headers.get("authorization");
  if (!bearer) {
    const origin = assertBrowserWrite(request);
    if (origin) return origin;
  }
  return requireOwner(request);
}

export async function ownerRead(request: Request) {
  return requireOwner(request);
}

export { error, handleRouteError };
