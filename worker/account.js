// Quién eres: sesión, invitados y todo lo que el sitio muestra de ti.
import { and, eq, inArray, or, sql } from "drizzle-orm";
import { database, sha256 } from "./db.js";
import { users, sessions, progress, unlocks, friends, matchPlayers, invites } from "./schema.js";
import { cookies, cookie, randomCode } from "./util.js";
import { NIVELES, TODAS } from "../shared/mundos.js";

const YEAR = 400 * 86400; // lo máximo que permite el navegador
export const COOKIE = "cooperium";

export async function openSession(env, request, userId) {
  const token = [...crypto.getRandomValues(new Uint8Array(32))].map((b) => b.toString(16).padStart(2, "0")).join("");
  const db = await database(env);
  await db.insert(sessions).values({ hash: await sha256(token), user: userId, created: Date.now() });
  return cookie(request, COOKIE, token, YEAR);
}
export const closeCookie = (request) => cookie(request, COOKIE, "", 0);
const tokenOf = (request) => { const t = cookies(request)[COOKIE]; return /^[0-9a-f]{64}$/.test(t || "") ? t : null; };

/** La persona de esta sesión, o null. */
export async function whoami(env, request) {
  const token = tokenOf(request); if (!token) return null;
  const db = await database(env);
  const row = await db.select({ u: users }).from(sessions).innerJoin(users, eq(users.id, sessions.user)).where(eq(sessions.hash, await sha256(token))).get();
  return row && !row.u.banned ? row.u : null;
}
export async function closeSession(env, request) {
  const token = tokenOf(request); if (!token) return;
  const db = await database(env); await db.delete(sessions).where(eq(sessions.hash, await sha256(token)));
}
export async function createUser(env, { nick, char = "miga", google = null }) {
  const db = await database(env), now = Date.now();
  for (let i = 0; i < 5; i++) {
    const row = { id: crypto.randomUUID(), nick, char, google, code: randomCode(6), seen: now, created: now, casco: "burbuja", broche: "luz", stats: "{}", sala: null, banned: 0 };
    const done = await db.insert(users).values(row).onConflictDoNothing().returning({ id: users.id });
    if (done.length) return row;
  }
  throw new Error("No se pudo crear la cuenta");
}

export const starsOf = (avance) => TODAS.reduce((s, n) => s + Math.max(avance.solo[n]?.e || 0, avance.coop[n]?.e || 0), 0);
/** Avance y colección desde las filas de la base. */
export function build(rowsP, rowsU) {
  const avance = { solo: {}, coop: {} }; for (const p of rowsP) (avance[p.mode] ||= {})[p.level] = { e: p.stars, m: p.best, v: p.plays };
  const de = (k) => rowsU.filter((u) => u.kind === k).map((u) => u.item);
  return { avance, logros: de("logro"), tesoros: de("tesoro"), estrellas: starsOf(avance) };
}
export async function profile(env, u) {
  const db = await database(env);
  const [p, k, f] = await db.batch([
    db.select().from(progress).where(eq(progress.user, u.id)), db.select().from(unlocks).where(eq(unlocks.user, u.id)),
    db.select({ n: sql`count(*)` }).from(friends).where(and(eq(friends.b, u.id), eq(friends.ok, 0))),
  ]);
  return { id: u.id, nick: u.nick, codigo: u.code, char: u.char, casco: u.casco, broche: u.broche, google: !!u.google, stats: JSON.parse(u.stats || "{}"), pedidos: Number(f[0].n), ...build(p, k) };
}

/** Une lo que jugaste como invitado con tu cuenta de Google. Se queda lo mejor de cada una. */
export async function mergeInto(env, guest, account) {
  const db = await database(env);
  const [gp, ap, gu] = await db.batch([db.select().from(progress).where(eq(progress.user, guest.id)), db.select().from(progress).where(eq(progress.user, account.id)), db.select().from(unlocks).where(eq(unlocks.user, guest.id))]);
  const mine = new Map(ap.map((r) => [r.mode + r.level, r])), ops = [];
  for (const r of gp) {
    const o = mine.get(r.mode + r.level), row = { user: account.id, mode: r.mode, level: r.level, stars: Math.max(r.stars, o?.stars || 0), best: NIVELES[r.level]?.libre ? Math.max(r.best, o?.best || 0) : Math.min(r.best || 1e9, o?.best || 1e9), plays: r.plays + (o?.plays || 0), at: Math.max(r.at, o?.at || 0) };
    ops.push(db.insert(progress).values(row).onConflictDoUpdate({ target: [progress.user, progress.mode, progress.level], set: row }));
  }
  for (const r of gu) ops.push(db.insert(unlocks).values({ ...r, user: account.id }).onConflictDoNothing());
  const a = JSON.parse(account.stats || "{}"), b = JSON.parse(guest.stats || "{}"); for (const k in b) a[k] = k === "mejorKm" ? Math.max(a[k] || 0, b[k]) : (a[k] || 0) + b[k];
  ops.push(db.update(users).set({ stats: JSON.stringify(a), seen: Date.now() }).where(eq(users.id, account.id)));
  // amistades del invitado: pasan a la cuenta, sin repetir ni quedar de amigo de uno mismo
  const fs = await db.select().from(friends).where(or(eq(friends.a, guest.id), eq(friends.b, guest.id)));
  for (const f of fs) { const other = f.a === guest.id ? f.b : f.a; if (other !== account.id) { const ya = await db.select().from(friends).where(or(and(eq(friends.a, account.id), eq(friends.b, other)), and(eq(friends.a, other), eq(friends.b, account.id)))).get(); if (!ya) ops.push(db.insert(friends).values({ a: f.a === guest.id ? account.id : f.a, b: f.b === guest.id ? account.id : f.b, ok: f.ok, at: f.at }).onConflictDoNothing()); else if (f.ok && !ya.ok) ops.push(db.update(friends).set({ ok: 1 }).where(and(eq(friends.a, ya.a), eq(friends.b, ya.b)))); } }
  // partidas del invitado: pasan a la cuenta, salvo las que ya jugó con ella
  ops.push(db.delete(matchPlayers).where(and(eq(matchPlayers.user, guest.id), inArray(matchPlayers.match, db.select({ m: matchPlayers.match }).from(matchPlayers).where(eq(matchPlayers.user, account.id))))));
  ops.push(db.update(matchPlayers).set({ user: account.id }).where(eq(matchPlayers.user, guest.id)));
  await db.batch(ops);
  await erase(env, guest.id);
}
/** Borra a una persona y todo lo suyo. */
export async function erase(env, id) {
  const db = await database(env);
  await db.batch([
    db.delete(sessions).where(eq(sessions.user, id)), db.delete(progress).where(eq(progress.user, id)), db.delete(unlocks).where(eq(unlocks.user, id)),
    db.delete(friends).where(or(eq(friends.a, id), eq(friends.b, id))), db.delete(invites).where(or(eq(invites.to, id), eq(invites.from, id))),
    db.delete(matchPlayers).where(eq(matchPlayers.user, id)), db.delete(users).where(eq(users.id, id)),
  ]);
}
