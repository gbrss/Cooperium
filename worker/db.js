import { drizzle } from "drizzle-orm/d1";
import { eq } from "drizzle-orm";
import { meta } from "./schema.js";

// La base se arma sola en el primer uso y se actualiza por pasos: para cambiarla, agrega un paso al final.
const STEPS = [
  [
    "CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT NOT NULL)",
    "CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, nick TEXT NOT NULL, code TEXT NOT NULL UNIQUE, google TEXT UNIQUE, char TEXT NOT NULL DEFAULT 'miga', casco TEXT NOT NULL DEFAULT 'burbuja', broche TEXT NOT NULL DEFAULT 'luz', stats TEXT NOT NULL DEFAULT '{}', sala TEXT, seen INTEGER NOT NULL, created INTEGER NOT NULL, banned INTEGER NOT NULL DEFAULT 0)",
    "CREATE INDEX IF NOT EXISTS users_seen ON users (seen)",
    "CREATE TABLE IF NOT EXISTS sessions (hash TEXT PRIMARY KEY, user TEXT NOT NULL, created INTEGER NOT NULL)",
    "CREATE INDEX IF NOT EXISTS sessions_user ON sessions (user)",
    "CREATE TABLE IF NOT EXISTS progress (user TEXT NOT NULL, mode TEXT NOT NULL, level TEXT NOT NULL, stars INTEGER NOT NULL, best INTEGER NOT NULL, plays INTEGER NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (user, mode, level))",
    "CREATE TABLE IF NOT EXISTS unlocks (user TEXT NOT NULL, kind TEXT NOT NULL, item TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (user, kind, item))",
    "CREATE TABLE IF NOT EXISTS friends (a TEXT NOT NULL, b TEXT NOT NULL, ok INTEGER NOT NULL DEFAULT 0, at INTEGER NOT NULL, PRIMARY KEY (a, b))",
    "CREATE INDEX IF NOT EXISTS friends_b ON friends (b)",
    "CREATE TABLE IF NOT EXISTS invites (to_user TEXT NOT NULL, from_user TEXT NOT NULL, room TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (to_user, from_user))",
    "CREATE TABLE IF NOT EXISTS matches (id TEXT PRIMARY KEY, mode TEXT NOT NULL, level TEXT NOT NULL, won INTEGER NOT NULL, stars INTEGER NOT NULL, secs INTEGER NOT NULL, hull INTEGER NOT NULL, km INTEGER NOT NULL, players INTEGER NOT NULL, team TEXT NOT NULL, at INTEGER NOT NULL)",
    "CREATE INDEX IF NOT EXISTS matches_at ON matches (at)",
    "CREATE INDEX IF NOT EXISTS matches_km ON matches (level, km)",
    "CREATE TABLE IF NOT EXISTS match_players (match TEXT NOT NULL, user TEXT NOT NULL, char TEXT NOT NULL, stats TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (match, user))",
    "CREATE INDEX IF NOT EXISTS mp_user ON match_players (user, at)",
    "CREATE TABLE IF NOT EXISTS messages (id TEXT PRIMARY KEY, user TEXT, text TEXT NOT NULL, contact TEXT, at INTEGER NOT NULL, read INTEGER NOT NULL DEFAULT 0)",
    "CREATE TABLE IF NOT EXISTS attempts (ip TEXT NOT NULL, kind TEXT NOT NULL, at INTEGER NOT NULL)",
    "CREATE INDEX IF NOT EXISTS attempts_ip ON attempts (ip, kind, at)",
  ],
];

let ready = null, secret = null;
async function migrate(env) {
  let v = 0;
  try { v = Number(await env.DB.prepare("SELECT v FROM meta WHERE k = 'version'").first("v")) || 0; } catch {} // base nueva: aún no existe la tabla
  for (; v < STEPS.length; v++) await env.DB.batch([...STEPS[v].map((q) => env.DB.prepare(q)), env.DB.prepare("INSERT INTO meta (k, v) VALUES ('version', ?1) ON CONFLICT (k) DO UPDATE SET v = ?1").bind(String(v + 1))]);
}
export async function database(env) {
  ready ||= migrate(env).catch((error) => { ready = null; throw error; });
  await ready;
  return drizzle(env.DB);
}

/** Clave propia del servidor para firmar. Se inventa una sola vez y vive en la base, nunca en el código. */
async function serverSecret(env) {
  if (secret) return secret;
  const db = await database(env);
  await db.insert(meta).values({ k: "secret", v: crypto.randomUUID() + crypto.randomUUID() }).onConflictDoNothing();
  return (secret = (await db.select().from(meta).where(eq(meta.k, "secret")).get()).v);
}
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
export async function sign(env, message) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(await serverSecret(env)), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key, enc.encode(message)));
}
export const sha256 = async (text) => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));
export function sameText(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
