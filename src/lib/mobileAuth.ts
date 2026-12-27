import { createHmac, createPublicKey, createVerify, randomBytes, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { sql } from "./db";
import { HttpError } from "./http";

export const APPLE_AUDIENCE = "vc.bardok.nivel0";
const GOOGLE_JWKS_URL = "https://www.googleapis.com/oauth2/v3/certs";
const APPLE_JWKS_URL = "https://appleid.apple.com/auth/keys";
const GOOGLE_ISSUERS = new Set(["https://accounts.google.com", "accounts.google.com"]);
const APPLE_ISSUER = "https://appleid.apple.com";
const CLOCK_SKEW_SEC = 60;
const SESSION_DAYS = 90;
const JWKS_TTL_MS = 60 * 60 * 1000;
const LOCAL_SECRET_FILE = path.join(process.cwd(), ".local-auth-secret");

export type AuthProvider = "google" | "apple";

export type SessionUser = {
  email: string;
  name: string;
  provider: AuthProvider;
};

type Jwk = { kid?: string; kty: string; n?: string; e?: string; alg?: string; use?: string };
type JwtHeader = { alg?: string; kid?: string };

const jwksCache = new Map<string, { keys: Jwk[]; fetchedAt: number }>();

export function allowedEmails(): Set<string> {
  const raw = process.env.ALLOWED_EMAILS?.trim() ?? "";
  return new Set(
    raw
      .split(",")
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean),
  );
}

export function googleClientId(): string {
  return process.env.GOOGLE_IOS_CLIENT_ID?.trim() ?? "";
}

export function googleSignInEnabled(): boolean {
  return googleClientId() !== "";
}

function assertAllowListConfigured() {
  if (allowedEmails().size === 0) {
    throw new HttpError("El acceso de la app no está configurado.", 503);
  }
}

function isEmailAllowed(email: string) {
  return allowedEmails().has(email.trim().toLowerCase());
}

async function authSecret() {
  const fromEnv = process.env.AUTH_SECRET?.trim() ?? "";
  if (fromEnv) return fromEnv;
  if (process.env.NODE_ENV === "production") {
    throw new HttpError("Falta AUTH_SECRET.", 503);
  }
  try {
    const existing = (await readFile(LOCAL_SECRET_FILE, "utf8")).trim();
    if (existing) return existing;
  } catch {
    // Local preview creates a secret the first time the app signs in.
  }
  const generated = randomBytes(32).toString("hex");
  await mkdir(path.dirname(LOCAL_SECRET_FILE), { recursive: true });
  await writeFile(LOCAL_SECRET_FILE, `${generated}\n`, { mode: 0o600 });
  return generated;
}

function b64urlJson(value: unknown) {
  return Buffer.from(JSON.stringify(value)).toString("base64url");
}

function parsePart<T>(part: string): T {
  try {
    return JSON.parse(Buffer.from(part, "base64url").toString("utf8")) as T;
  } catch {
    throw new HttpError("Token inválido.", 401);
  }
}

function splitJwt(token: string): [string, string, string] {
  const parts = token.split(".");
  if (parts.length !== 3 || parts.some((part) => !part)) throw new HttpError("Token inválido.", 401);
  return parts as [string, string, string];
}

async function fetchJwks(url: string, force = false) {
  const cached = jwksCache.get(url);
  if (!force && cached && Date.now() - cached.fetchedAt < JWKS_TTL_MS) return cached.keys;
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) throw new HttpError("No se pudieron verificar las claves de acceso.", 502);
  const body = (await response.json()) as { keys?: Jwk[] };
  const keys = Array.isArray(body.keys) ? body.keys : [];
  if (!keys.length) throw new HttpError("No se pudieron verificar las claves de acceso.", 502);
  jwksCache.set(url, { keys, fetchedAt: Date.now() });
  return keys;
}

function findJwk(keys: Jwk[], kid?: string) {
  if (kid) {
    const match = keys.find((key) => key.kid === kid);
    if (match) return match;
  }
  if (keys.length === 1) return keys[0];
  throw new HttpError("Token inválido.", 401);
}

function verifyRs256(token: string, jwk: Jwk) {
  const [headerPart, payloadPart, signature] = splitJwt(token);
  const header = parsePart<JwtHeader>(headerPart);
  if (header.alg !== "RS256") throw new HttpError("Token inválido.", 401);
  const key = createPublicKey({ key: jwk, format: "jwk" });
  const verifier = createVerify("RSA-SHA256");
  verifier.update(`${headerPart}.${payloadPart}`);
  verifier.end();
  if (!verifier.verify(key, Buffer.from(signature, "base64url"))) {
    throw new HttpError("Token inválido.", 401);
  }
  return parsePart<Record<string, unknown>>(payloadPart);
}

async function verifyOidc(token: string, jwksUrl: string) {
  const [headerPart] = splitJwt(token);
  const header = parsePart<JwtHeader>(headerPart);
  let keys = await fetchJwks(jwksUrl);
  try {
    return verifyRs256(token, findJwk(keys, header.kid));
  } catch (err) {
    if (err instanceof HttpError && err.status === 401) {
      keys = await fetchJwks(jwksUrl, true);
      return verifyRs256(token, findJwk(keys, header.kid));
    }
    throw err;
  }
}

function asString(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : "";
}

function audienceMatches(aud: unknown, expected: string) {
  if (typeof aud === "string") return aud === expected;
  if (Array.isArray(aud)) return aud.includes(expected);
  return false;
}

function assertNotExpired(claims: Record<string, unknown>) {
  const exp = typeof claims.exp === "number" ? claims.exp : Number(claims.exp);
  if (!Number.isFinite(exp) || exp + CLOCK_SKEW_SEC < Math.floor(Date.now() / 1000)) {
    throw new HttpError("Token caducado.", 401);
  }
}

function truthy(value: unknown) {
  return value === true || value === "true";
}

export async function signAppSession(user: SessionUser) {
  const now = Math.floor(Date.now() / 1000);
  const header = b64urlJson({ alg: "HS256", typ: "JWT" });
  const payload = b64urlJson({
    email: user.email,
    name: user.name,
    provider: user.provider,
    iat: now,
    exp: now + SESSION_DAYS * 24 * 60 * 60,
  });
  const data = `${header}.${payload}`;
  const sig = createHmac("sha256", await authSecret()).update(data).digest("base64url");
  return `${data}.${sig}`;
}

export async function verifyAppSession(token: string): Promise<SessionUser | null> {
  try {
    assertAllowListConfigured();
    const [headerPart, payloadPart, signature] = splitJwt(token);
    const header = parsePart<JwtHeader>(headerPart);
    if (header.alg !== "HS256") return null;
    const expected = createHmac("sha256", await authSecret()).update(`${headerPart}.${payloadPart}`).digest();
    const actual = Buffer.from(signature, "base64url");
    if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;
    const claims = parsePart<Record<string, unknown>>(payloadPart);
    const exp = typeof claims.exp === "number" ? claims.exp : Number(claims.exp);
    if (!Number.isFinite(exp) || exp + CLOCK_SKEW_SEC < Math.floor(Date.now() / 1000)) return null;
    const email = asString(claims.email).toLowerCase();
    const provider = claims.provider === "google" || claims.provider === "apple" ? claims.provider : null;
    if (!email || !provider || !isEmailAllowed(email)) return null;
    return { email, name: asString(claims.name) || email, provider };
  } catch {
    return null;
  }
}

export async function loginWithGoogle(idToken: string) {
  assertAllowListConfigured();
  if (!googleSignInEnabled()) throw new HttpError("El acceso con Google no está configurado.", 503);
  if (!idToken.trim()) throw new HttpError("Falta el token de Google.", 400);
  const claims = await verifyOidc(idToken.trim(), GOOGLE_JWKS_URL);
  const iss = asString(claims.iss);
  if (!GOOGLE_ISSUERS.has(iss)) throw new HttpError("Emisor de Google inválido.", 401);
  if (!audienceMatches(claims.aud, googleClientId())) throw new HttpError("Audiencia de Google inválida.", 401);
  assertNotExpired(claims);
  if (!truthy(claims.email_verified)) throw new HttpError("El email de Google no está verificado.", 403);
  const email = asString(claims.email).toLowerCase();
  if (!email) throw new HttpError("Google no devolvió un email.", 403);
  if (!isEmailAllowed(email)) throw new HttpError("Esta cuenta no está autorizada.", 403);
  const user: SessionUser = { email, name: asString(claims.name) || email, provider: "google" };
  return { token: await signAppSession(user), user };
}

function appleName(fullName: unknown) {
  if (!fullName) return "";
  if (typeof fullName === "string") return fullName.trim();
  if (typeof fullName === "object") {
    const row = fullName as Record<string, unknown>;
    return [row.givenName, row.familyName].map((part) => (typeof part === "string" ? part.trim() : "")).filter(Boolean).join(" ");
  }
  return "";
}

export async function loginWithApple(input: { identityToken: string; email?: string; fullName?: unknown }) {
  assertAllowListConfigured();
  if (!input.identityToken.trim()) throw new HttpError("Falta el token de Apple.", 400);
  const claims = await verifyOidc(input.identityToken.trim(), APPLE_JWKS_URL);
  if (asString(claims.iss) !== APPLE_ISSUER) throw new HttpError("Emisor de Apple inválido.", 401);
  if (!audienceMatches(claims.aud, APPLE_AUDIENCE)) throw new HttpError("Audiencia de Apple inválida.", 401);
  assertNotExpired(claims);
  const sub = asString(claims.sub);
  if (!sub) throw new HttpError("Token de Apple inválido.", 401);

  const stored = await sql<{ email: string; name: string | null }>(
    "select email, name from apple_identities where sub = $1",
    [sub],
  );
  const email = (asString(claims.email) || input.email?.trim() || stored[0]?.email || "").toLowerCase();
  if (!email) throw new HttpError("Apple no devolvió un email. Vuelve a iniciar sesión compartiéndolo.", 403);
  if (claims.email != null && claims.email_verified != null && !truthy(claims.email_verified)) {
    throw new HttpError("El email de Apple no está verificado.", 403);
  }
  if (!isEmailAllowed(email)) throw new HttpError("Esta cuenta no está autorizada.", 403);
  const name = appleName(input.fullName) || stored[0]?.name || email;
  await sql(
    `insert into apple_identities (sub, email, name, updated_at)
     values ($1, $2, $3, now())
     on conflict (sub) do update set
       email = excluded.email,
       name = coalesce(excluded.name, apple_identities.name),
       updated_at = now()`,
    [sub, email, name],
  );
  const user: SessionUser = { email, name, provider: "apple" };
  return { token: await signAppSession(user), user };
}

export function bearerToken(request: Request) {
  const header = request.headers.get("authorization") ?? "";
  const match = header.match(/^Bearer\s+(\S+)/i);
  return match?.[1] ?? null;
}
