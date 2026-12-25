import { and, desc, eq, gt, like, or, sql, inArray } from "drizzle-orm";
import { database, sign, sameText } from "./db.js";
import { users, matches, messages, sessions } from "./schema.js";
import { json, fail, body, cookies, cookie, tooMany, ipOf, cleanNick, cleanText } from "./util.js";
import { LISTA_MUNDOS } from "../shared/mundos.js";

const DAY = 86400000, NAME = "coop_admin";
const token = async (env, exp) => `${exp}.${await sign(env, `admin|${exp}|${env.ADMIN_PASSWORD}`)}`;
async function inside(request, env) {
  const v = cookies(request)[NAME]; if (!v || !env.ADMIN_PASSWORD) return false;
  const exp = Number(v.split(".")[0]); return exp > Date.now() && sameText(v, await token(env, exp));
}
export async function admin(request, env, path) {
  const method = request.method, db = await database(env);
  if (path === "/entrar" && method === "POST") {
    if (!env.ADMIN_PASSWORD) return fail("Falta configurar el secreto ADMIN_PASSWORD en Cloudflare", 503);
    if (await tooMany(db, ipOf(request), "admin", 8, 900000, false)) return fail("Demasiados intentos. Espera 15 minutos.", 429);
    const { clave } = await body(request);
    if (!sameText(await sign(env, "pw|" + String(clave ?? "")), await sign(env, "pw|" + env.ADMIN_PASSWORD))) { await tooMany(db, ipOf(request), "admin", 99, 900000); return fail("Clave incorrecta", 401); }
    return json({ ok: true }, 200, { "set-cookie": cookie(request, NAME, await token(env, Date.now() + DAY / 2), DAY / 2000, "Strict") });
  }
  if (path === "/salir" && method === "POST") return json({ ok: true }, 200, { "set-cookie": cookie(request, NAME, "", 0, "Strict") });
  if (!(await inside(request, env))) return fail("Inicia sesión", 401);
  const now = Date.now(), url = new URL(request.url);

  if (path === "/resumen" && method === "GET") {
    const n = (q) => q.then((r) => Number(r.n)), c = { n: sql`count(*)` };
    const [gente, google, hoy, linea, partidas, semana, sinLeer] = await Promise.all([
      n(db.select(c).from(users).get()), n(db.select(c).from(users).where(sql`google IS NOT NULL`).get()), n(db.select(c).from(users).where(gt(users.seen, now - DAY)).get()), n(db.select(c).from(users).where(gt(users.seen, now - 150000)).get()),
      n(db.select(c).from(matches).get()), n(db.select(c).from(matches).where(gt(matches.at, now - 7 * DAY)).get()), n(db.select(c).from(messages).where(eq(messages.read, 0)).get()),
    ]);
    const niveles = await db.select({ nivel: matches.level, modo: matches.mode, n: sql`count(*)`, ganadas: sql`sum(won)`, seg: sql`round(avg(secs))`, casco: sql`round(avg(hull))`, gente: sql`round(avg(players), 1)` }).from(matches).groupBy(matches.level, matches.mode);
    const dias = await db.select({ d: sql`CAST(at / 86400000 AS INTEGER)`, n: sql`count(*)` }).from(matches).where(gt(matches.at, now - 14 * DAY)).groupBy(sql`1`);
    return json({ gente, google, hoy, linea, partidas, semana, sinLeer, niveles, dias });
  }
  if (path === "/partidas" && method === "GET") return json({ partidas: await db.select().from(matches).orderBy(desc(matches.at)).limit(60) });
  if (path === "/gente" && method === "GET") {
    const q = cleanText(url.searchParams.get("q"), 30).replace(/[%_]/g, "");
    const rows = await db.select().from(users).where(q ? or(like(users.nick, `%${q}%`), eq(users.code, q.toUpperCase())) : undefined).orderBy(desc(users.seen)).limit(80);
    return json({ gente: rows.map((u) => ({ id: u.id, nick: u.nick, codigo: u.code, google: !!u.google, char: u.char, visto: u.seen, alta: u.created, bloqueada: !!u.banned, partidas: JSON.parse(u.stats || "{}").partidas || 0 })) });
  }
  if (path === "/gente" && method === "POST") {
    const d = await body(request), id = String(d.id), set = {};
    if (d.nick !== undefined) { set.nick = cleanNick(d.nick); if (!set.nick) return fail("Ese apodo no sirve"); }
    if (d.bloqueada !== undefined) set.banned = d.bloqueada ? 1 : 0;
    if (Object.keys(set).length) await db.update(users).set(set).where(eq(users.id, id));
    if (set.banned) await db.delete(sessions).where(eq(sessions.user, id));
    return json({ ok: true });
  }
  if (path === "/marcas" && method === "GET") return json({ marcas: await db.select().from(matches).where(inArray(matches.level, LISTA_MUNDOS.map((m) => m.libre))).orderBy(desc(matches.km)).limit(60) });
  if (path === "/marcas" && method === "POST") { await db.delete(matches).where(and(eq(matches.id, String((await body(request)).id)), inArray(matches.level, LISTA_MUNDOS.map((m) => m.libre)))); return json({ ok: true }); }
  if (path === "/mensajes" && method === "GET") return json({ mensajes: await db.select({ id: messages.id, texto: messages.text, contacto: messages.contact, at: messages.at, leido: messages.read, nick: users.nick }).from(messages).leftJoin(users, eq(users.id, messages.user)).orderBy(desc(messages.at)).limit(100) });
  if (path === "/mensajes" && method === "POST") { const d = await body(request); if (d.borrar) await db.delete(messages).where(eq(messages.id, String(d.id))); else await db.update(messages).set({ read: 1 }).where(eq(messages.id, String(d.id))); return json({ ok: true }); }
  return fail("No encontrado", 404);
}
