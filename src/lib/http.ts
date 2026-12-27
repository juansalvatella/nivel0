import { NextResponse } from "next/server";

const MAX_JSON_BYTES = 200_000;

export function json(data: unknown, status = 200, headers?: HeadersInit) {
  return NextResponse.json(data, {
    status,
    headers: {
      "cache-control": "private, no-store",
      ...headers,
    },
  });
}

export function error(message: string, status: number) {
  return json({ error: message }, status);
}

export function assertBrowserWrite(request: Request): NextResponse | null {
  const site = request.headers.get("sec-fetch-site");
  if (site === "same-origin" || site === "none") return null;
  if (site) return error("Origen no permitido.", 403);
  const origin = request.headers.get("origin");
  if (!origin || origin === "null") return error("Origen no permitido.", 403);
  return null;
}

export async function readJson<T>(request: Request): Promise<T> {
  const length = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(length) && length > MAX_JSON_BYTES) {
    throw new HttpError("El envío es demasiado grande.", 413);
  }
  const text = await request.text();
  if (text.length > MAX_JSON_BYTES) {
    throw new HttpError("El envío es demasiado grande.", 413);
  }
  if (!text) return {} as T;
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new HttpError("JSON no válido.", 400);
  }
}

export class HttpError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export function handleRouteError(err: unknown) {
  if (err instanceof HttpError) return error(err.message, err.status);
  console.error(err);
  return error("No se pudo completar la acción.", 500);
}

export function asString(value: unknown, max: number, field: string, required = false): string {
  if (value == null) {
    if (required) throw new HttpError(`Falta ${field}.`, 400);
    return "";
  }
  if (typeof value !== "string") throw new HttpError(`${field} no es válido.`, 400);
  const trimmed = value.trim();
  if (required && !trimmed) throw new HttpError(`Falta ${field}.`, 400);
  if (trimmed.length > max) throw new HttpError(`${field} es demasiado largo.`, 400);
  return trimmed;
}

export function asInt(value: unknown, field: string, min: number, max: number): number {
  const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  if (!Number.isInteger(n) || n < min || n > max) {
    throw new HttpError(`${field} no es válido.`, 400);
  }
  return n;
}

export function asNumber(value: unknown, field: string, min: number, max: number): number {
  const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  if (!Number.isFinite(n) || n < min || n > max) {
    throw new HttpError(`${field} no es válido.`, 400);
  }
  return Math.round(n * 100) / 100;
}

export function asBool(value: unknown): boolean {
  return value === true;
}

export function asOptionalInt(value: unknown, field: string, min: number, max: number): number | null {
  if (value == null || value === "") return null;
  return asInt(value, field, min, max);
}
