import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { sql } from "./db";
import { error } from "./http";
import { bearerToken, verifyAppSession } from "./mobileAuth";

const COOKIE = "n0_owner";
const SESSION_DAYS = 30;
const LOCAL_PASSWORD_FILE = path.join(process.cwd(), ".local-admin-password");

function published() {
  return (process.env.CURSOR_APP_ID?.trim() ?? "") !== "";
}

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function safeEqual(a: string, b: string) {
  const left = createHash("sha256").update(a).digest();
  const right = createHash("sha256").update(b).digest();
  return timingSafeEqual(left, right);
}

export async function getAdminPassword(): Promise<string | null> {
  const fromEnv = process.env.NIVEL0_ADMIN_PASSWORD?.trim() ?? "";
  if (fromEnv) return fromEnv;
  if (published() || process.env.NODE_ENV === "production") return null;
  try {
    const existing = (await readFile(LOCAL_PASSWORD_FILE, "utf8")).trim();
    if (existing) return existing;
  } catch {
    // Local preview creates a password the first time editing is needed.
  }
  const generated = randomBytes(18).toString("base64url");
  await mkdir(path.dirname(LOCAL_PASSWORD_FILE), { recursive: true });
  await writeFile(LOCAL_PASSWORD_FILE, `${generated}\n`, { mode: 0o600 });
  return generated;
}

export async function editingAvailable() {
  return (await getAdminPassword()) !== null;
}

function readCookie(request: Request, name: string) {
  const header = request.headers.get("cookie") ?? "";
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return null;
}

export async function isOwner(request: Request) {
  const bearer = bearerToken(request);
  if (bearer) return (await verifyAppSession(bearer)) !== null;
  const token = readCookie(request, COOKIE);
  if (!token) return false;
  const rows = await sql<{ token_hash: string }>(
    "select token_hash from sessions where token_hash = $1 and expires_at > now()",
    [hashToken(token)],
  );
  return rows.length > 0;
}

export async function requireOwner(request: Request) {
  if (await isOwner(request)) return null;
  return error("Solo el dueño puede editar.", 401);
}

export async function login(password: string) {
  const expected = await getAdminPassword();
  if (!expected) {
    return { ok: false as const, status: 503, message: "La edición aún no está activada." };
  }
  if (!safeEqual(password, expected)) {
    return { ok: false as const, status: 401, message: "Contraseña incorrecta." };
  }
  const token = randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await sql("delete from sessions where expires_at <= now()");
  await sql("insert into sessions (token_hash, expires_at) values ($1, $2)", [hashToken(token), expires.toISOString()]);
  return { ok: true as const, token, expires };
}

export async function logout(request: Request) {
  const token = readCookie(request, COOKIE);
  if (token) {
    await sql("delete from sessions where token_hash = $1", [hashToken(token)]);
  }
}

export function sessionCookie(token: string, expires: Date) {
  const secure = published();
  return `${COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Expires=${expires.toUTCString()}${secure ? "; Secure" : ""}`;
}

export function clearSessionCookie() {
  const secure = published();
  return `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure ? "; Secure" : ""}`;
}
