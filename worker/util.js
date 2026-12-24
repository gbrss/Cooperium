import { and, eq, gt, lt, sql } from "drizzle-orm";
import { attempts } from "./schema.js";
import { limpiarApodo } from "../shared/apodo.js";

export const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers } });
export const fail = (message, status = 400, headers) => json({ error: message }, status, headers);

export async function body(request, max = 4096) {
  const text = await request.text();
  if (text.length > max) return {};
  try { const data = JSON.parse(text); return data && typeof data === "object" ? data : {}; } catch { return {}; }
}
export const sameOrigin = (request) => {
  const origin = request.headers.get("origin");
  try { return !!origin && new URL(origin).host === new URL(request.url).host; } catch { return false; }
};
export const cleanNick = limpiarApodo;
export const cleanText = (v, max) => String(v ?? "").replace(/[\u0000-\u0008\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, " ").trim().slice(0, max);

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const randomCode = (n) => [...crypto.getRandomValues(new Uint8Array(n))].map((b) => ALPHABET[b % ALPHABET.length]).join("");
export const ipOf = (request) => request.headers.get("cf-connecting-ip") || "local";

/** true si esa dirección ya superó el máximo dentro de la ventana; si no, anota el intento. */
export async function tooMany(db, ip, kind, max, windowMs, note = true) {
  const now = Date.now();
  const { n } = await db.select({ n: sql`count(*)` }).from(attempts).where(and(eq(attempts.ip, ip), eq(attempts.kind, kind), gt(attempts.at, now - windowMs))).get();
  if (Number(n) >= max) return true;
  if (note) { await db.insert(attempts).values({ ip, kind, at: now }); if (Math.random() < 0.05) await db.delete(attempts).where(lt(attempts.at, now - 86400000)); }
  return false;
}
export const cookies = (request) => Object.fromEntries((request.headers.get("cookie") || "").split(/;\s*/).filter(Boolean).map((c) => { const i = c.indexOf("="); return [c.slice(0, i), c.slice(i + 1)]; }));
export const cookie = (request, name, value, maxAge, same = "Lax") => `${name}=${value}; Path=/; HttpOnly; ${new URL(request.url).protocol === "https:" ? "Secure; " : ""}SameSite=${same}; Max-Age=${maxAge}`;
