import { HttpError } from "./http";

const HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtu.be",
  "www.youtu.be",
  "youtube-nocookie.com",
  "www.youtube-nocookie.com",
]);

export function normalizeYoutubeUrl(value: string): string {
  if (!value) return "";
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new HttpError("El enlace de YouTube no es válido.", 400);
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new HttpError("El enlace de YouTube no es válido.", 400);
  }
  if (!HOSTS.has(url.hostname)) {
    throw new HttpError("Solo se admiten enlaces de YouTube.", 400);
  }
  const id = youtubeId(url);
  if (!id) throw new HttpError("No se reconoce el vídeo de YouTube.", 400);
  return `https://www.youtube.com/watch?v=${id}`;
}

export function youtubeIdFromUrl(value: string): string | null {
  if (!value) return null;
  try {
    return youtubeId(new URL(value));
  } catch {
    return null;
  }
}

function youtubeId(url: URL): string | null {
  if (url.hostname === "youtu.be" || url.hostname === "www.youtu.be") {
    const id = url.pathname.split("/").filter(Boolean)[0] ?? "";
    return validId(id) ? id : null;
  }
  const v = url.searchParams.get("v");
  if (v && validId(v)) return v;
  const parts = url.pathname.split("/").filter(Boolean);
  if ((parts[0] === "embed" || parts[0] === "shorts" || parts[0] === "live") && parts[1] && validId(parts[1])) {
    return parts[1];
  }
  return null;
}

function validId(id: string) {
  return /^[A-Za-z0-9_-]{11}$/.test(id);
}
