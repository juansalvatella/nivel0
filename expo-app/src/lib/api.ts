import { apiBaseUrl } from "./config";
import type { GameState, PlanningState, Session } from "./models";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function api<T>(path: string, init: RequestInit = {}, token?: string | null): Promise<T> {
  const headers = new Headers(init.headers);
  if (!(init.body instanceof FormData) && !headers.has("content-type") && init.body) {
    headers.set("content-type", "application/json");
  }
  if (token) headers.set("authorization", `Bearer ${token}`);
  const response = await fetch(`${apiBaseUrl()}${path}`, { ...init, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new ApiError(data.error || "No se pudo completar la acción.", response.status);
  return data as T;
}

export function loadState(token?: string | null) {
  return api<GameState>("/api/state", {}, token);
}

export function loadPlanning(token: string) {
  return api<PlanningState>("/api/planning", {}, token);
}

export function loginApple(body: { identityToken: string; email?: string | null; fullName?: unknown }) {
  return api<Session>("/api/auth/apple", { method: "POST", body: JSON.stringify(body) });
}

export function loginGoogle(idToken: string) {
  return api<Session>("/api/auth/google", { method: "POST", body: JSON.stringify({ idToken }) });
}

export function authConfig() {
  return api<{ google: boolean }>("/api/auth/config");
}

export function euros(cents: number) {
  return new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(cents / 100);
}
