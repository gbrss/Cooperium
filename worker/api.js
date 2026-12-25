import { and, desc, eq, gt, inArray, or, sql } from "drizzle-orm";
import { database } from "./db.js";
import { users, friends, invites, matches, matchPlayers, messages } from "./schema.js";
import { whoami, createUser, openSession, closeSession, closeCookie, profile, erase } from "./account.js";
import { googleReady, googleStart, googleBack } from "./google.js";
import { saveMatch } from "./results.js";
import { admin } from "./admin.js";
import { json, fail, body, sameOrigin, cleanNick, cleanText, tooMany, ipOf } from "./util.js";
import { PERSONAJES } from "../shared/personajes.js";
import { NIVELES, estrellasDe, tiempoEstrella, minimo, mundoDe, LISTA_MUNDOS } from "../shared/mundos.js";
import { PALABRAS, CODIGO, aCodigo } from "../shared/palabras.js";
import { abreCasco, abreBroche } from "../shared/logros.js";

const ONLINE = 150000;
export const roomStub = (env, code) => env.SALAS.get(env.SALAS.idFromName(code), { locationHint: "sam" });

export async function api(request, env) {
  const url = new URL(request.url), path = url.pathname.slice(4).replace(/\/$/, ""), method = request.method;
  if (path === "/google" && method === "GET") return googleStart(request, env);
  if (path === "/google/vuelta" && method === "GET") return googleBack(request, env);
  if (method !== "GET" && !sameOrigin(request)) return fail("Origen no permitido", 403);
  if (path.startsWith("/admin/")) return admin(request, env, path.slice(6));
  const db = await database(env), me = await whoami(env, request);

  if (path === "/yo" && method === "GET") {
    if (me && Date.now() - me.seen > 240000) await db.update(users).set({ seen: Date.now() }).where(eq(users.id, me.id));
    return json({ yo: me ? await profile(env, me) : null, google: googleReady(env) });
  }
  if (path === "/invitado" && method === "POST") {
    if (me) return json({ yo: await profile(env, me) });
    const d = await body(request), nick = cleanNick(d.nick); if (!nick) return fail("Ese apodo no sirve. Prueba con otro.");
    if (await tooMany(db, ipOf(request), "alta", 120, 3600000)) return fail("Muchas cuentas nuevas desde esta red. Intenta en un rato.", 429);
    const u = await createUser(env, { nick, char: PERSONAJES[d.char] ? d.char : "miga" });
    return json({ yo: await profile(env, u) }, 200, { "set-cookie": await openSession(env, request, u.id) });
  }
  const code = path.match(/^\/salas\/([A-Z0-9]{3,13})$/);
  if (code && method === "GET") return CODIGO.test(code[1]) ? json(await roomStub(env, code[1]).info()) : json({ existe: false });
  if (path === "/marcas" && method === "GET") {
    const de = (level) => db.select({ equipo: matches.team, km: matches.km, n: matches.players, modo: matches.mode }).from(matches).where(eq(matches.level, level)).orderBy(desc(matches.km)).limit(20);
    const [nave, cocina] = await db.batch(LISTA_MUNDOS.map((m) => de(m.libre)));
    return json({ top: nave, tops: { nave, cocina } });
  }
  if (path === "/mensaje" && method === "POST") {
    const d = await body(request), text = cleanText(d.texto, 1500); if (text.length < 5) return fail("Cuéntanos un poco más.");
    if (await tooMany(db, ipOf(request), "mensaje", 5, 3600000)) return fail("Ya recibimos varios mensajes tuyos. Intenta más tarde.", 429);
    await db.insert(messages).values({ id: crypto.randomUUID(), user: me?.id || null, text, contact: cleanText(d.contacto, 120) || null, at: Date.now() }); return json({ ok: true });
  }
  if (!me) return fail("Primero elige tu apodo", 401);

  if (path === "/yo" && method === "POST") {
    const d = await body(request), set = {}, p = await profile(env, me);
    if (d.nick !== undefined) { set.nick = cleanNick(d.nick); if (!set.nick) return fail("Ese apodo no sirve. Prueba con otro."); }
    if (d.char !== undefined && PERSONAJES[d.char]) set.char = d.char;
    if (d.casco !== undefined) { if (!abreCasco(d.casco, p.estrellas)) return fail("Ese casco aún está cerrado"); set.casco = d.casco; }
    if (d.broche !== undefined) { if (!abreBroche(d.broche, p.logros)) return fail("Ese broche aún está cerrado"); set.broche = d.broche; }
    if (Object.keys(set).length) await db.update(users).set(set).where(eq(users.id, me.id));
    return json({ yo: { ...p, ...set } });
  }
  if (path === "/salir" && method === "POST") { await closeSession(env, request); return json({ ok: true }, 200, { "set-cookie": closeCookie(request) }); }
  if (path === "/borrar" && method === "POST") { if ((await body(request)).seguro !== me.code) return fail("Falta confirmar"); await erase(env, me.id); return json({ ok: true }, 200, { "set-cookie": closeCookie(request) }); }

  /* ---------- salas ---------- */
  if (path === "/salas" && method === "POST") {
    if (await tooMany(db, me.id, "sala", 30, 3600000)) return fail("Creaste muchas salas seguidas. Espera un poco.", 429);
    const d = await body(request), r = crypto.getRandomValues(new Uint32Array(8));
    for (let i = 0; i < 7; i++) {
      const c = PALABRAS[r[i] % PALABRAS.length] + (i > 3 ? String(10 + (r[7] >> (i * 3)) % 89) : "");
      if (await roomStub(env, c).open(c, { nivel: NIVELES[d.nivel] ? d.nivel : null })) return json({ codigo: c });
    }
    return fail("No se pudo crear la sala. Intenta otra vez.", 503);
  }

  /* ---------- solitario ---------- */
  if (path === "/solo" && method === "POST") {
    const d = await body(request), list = (Array.isArray(d.partidas) ? d.partidas : []).slice(0, 10), done = []; let last = null;
    for (const p of list) { const r = checkSolo(p); if (r) last = (await saveMatch(env, "solo", r, [{ user: me.id, id: 1, char: r.gente[0].char }]))[me.id]; done.push(p?.uid); }
    const u = await db.select().from(users).where(eq(users.id, me.id)).get();
    return json({ guardadas: done, premio: last, yo: await profile(env, u) });
  }
  if (path === "/partidas" && method === "GET") {
    const rows = await db.select({ m: matches, char: matchPlayers.char }).from(matchPlayers).innerJoin(matches, eq(matches.id, matchPlayers.match)).where(eq(matchPlayers.user, me.id)).orderBy(desc(matchPlayers.at)).limit(30);
    return json({ partidas: rows.map(({ m, char }) => ({ id: m.id, modo: m.mode, nivel: m.level, gano: !!m.won, estrellas: m.stars, seg: m.secs, km: m.km, n: m.players, equipo: m.team, at: m.at, char })) });
  }

  /* ---------- amigos ---------- */
  const between = (x) => or(and(eq(friends.a, me.id), eq(friends.b, x)), and(eq(friends.a, x), eq(friends.b, me.id)));
  if (path === "/amigos" && method === "GET") {
    const f = await db.select().from(friends).where(or(eq(friends.a, me.id), eq(friends.b, me.id))), ids = f.map((r) => (r.a === me.id ? r.b : r.a));
    const us = ids.length ? await db.select({ id: users.id, nick: users.nick, char: users.char, seen: users.seen, sala: users.sala }).from(users).where(inArray(users.id, ids.slice(0, 90))) : [], by = new Map(us.map((u) => [u.id, u])), now = Date.now();
    const L = f.map((r) => { const u = by.get(r.a === me.id ? r.b : r.a), on = u && now - u.seen < ONLINE; return u && { id: u.id, nick: u.nick, char: u.char, estado: r.ok ? "amigo" : r.a === me.id ? "enviado" : "pide", linea: !!(r.ok && on), sala: r.ok && on ? u.sala : null, visto: r.ok ? u.seen : null }; }).filter(Boolean);
    return json({ amigos: L.sort((a, b) => b.linea - a.linea || a.nick.localeCompare(b.nick)) });
  }
  if (path === "/amigos" && method === "POST") {
    const c = String((await body(request)).codigo || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (await tooMany(db, me.id, "amigo", 40, 3600000)) return fail("Muchas solicitudes seguidas. Espera un poco.", 429);
    const u = c.length === 6 && (await db.select().from(users).where(eq(users.code, c)).get()); if (!u || u.banned) return fail("No encontramos ese código", 404);
    if (u.id === me.id) return fail("Ese código es el tuyo. Compártelo con alguien.");
    const ya = await db.select().from(friends).where(between(u.id)).get();
    if (ya?.ok) return json({ ok: true, estado: "amigo", nick: u.nick });
    if (ya && ya.b === me.id) { await db.update(friends).set({ ok: 1 }).where(and(eq(friends.a, ya.a), eq(friends.b, ya.b))); return json({ ok: true, estado: "amigo", nick: u.nick }); }
    if (!ya) await db.insert(friends).values({ a: me.id, b: u.id, ok: 0, at: Date.now() }).onConflictDoNothing();
    return json({ ok: true, estado: "enviado", nick: u.nick });
  }
  if (path === "/amigos/responder" && method === "POST") {
    const d = await body(request), w = and(eq(friends.a, String(d.id)), eq(friends.b, me.id), eq(friends.ok, 0));
    if (d.si) await db.update(friends).set({ ok: 1 }).where(w); else await db.delete(friends).where(w); return json({ ok: true });
  }
  if (path === "/amigos/quitar" && method === "POST") { await db.delete(friends).where(between(String((await body(request)).id))); return json({ ok: true }); }
  if (path === "/amigos/invitar" && method === "POST") {
    const d = await body(request), room = aCodigo(d.sala); if (!CODIGO.test(room)) return fail("Sala no válida");
    const f = await db.select().from(friends).where(and(between(String(d.id)), eq(friends.ok, 1))).get(); if (!f) return fail("Solo puedes invitar a tus amigos", 403);
    const row = { to: String(d.id), from: me.id, room, at: Date.now() }; await db.insert(invites).values(row).onConflictDoUpdate({ target: [invites.to, invites.from], set: row }); return json({ ok: true });
  }
  // El sitio avisa cada tanto que sigues ahí y recoge lo que te haya llegado.
  if (path === "/latido" && method === "POST") {
    const now = Date.now(); if (now - me.seen > 45000) await db.update(users).set({ seen: now }).where(eq(users.id, me.id));
    const [inv, ped] = await db.batch([db.select({ de: users.nick, char: users.char, from: invites.from, sala: invites.room }).from(invites).innerJoin(users, eq(users.id, invites.from)).where(and(eq(invites.to, me.id), gt(invites.at, now - 600000))), db.select({ n: sql`count(*)` }).from(friends).where(and(eq(friends.b, me.id), eq(friends.ok, 0)))]);
    if (inv.length) await db.delete(invites).where(eq(invites.to, me.id));
    return json({ invitaciones: inv.map(({ de, char, sala }) => ({ de, char, sala })), pedidos: Number(ped[0].n) });
  }
  return fail("No encontrado", 404);
}

/** El solitario corre en tu equipo: aquí se revisa que el resultado sea posible antes de guardarlo. */
function checkSolo(p) {
  const n = NIVELES[p?.nivel], num = (v, a, b) => Math.max(a, Math.min(b, Math.round(Number(v) || 0))); if (!n || !PERSONAJES[p.char]) return null;
  const seg = num(p.seg, 0, 7200), libre = !!n.libre, gano = libre || p.gano === true, casco = num(p.casco, 0, 100);
  if (gano && !libre && seg < minimo(p.nivel)) return null;
  const km = libre ? num(p.km, 0, mundoDe(p.nivel).id === "nave" ? seg * 14 : seg / 4) : num(p.km, 0, 5000), e = {}, top = Math.ceil(seg / 1.5) + 5;
  for (const k of ["reparar", "sacos", "rebotes", "parches", "fuegos", "cables", "pelusas", "levantar", "caidas", "picar", "platos", "lavados", "ollas", "gaviotas"]) if (p.e?.[k] !== undefined) e[k] = num(p.e[k], 0, top); e.camino = num(p.e?.camino, 0, seg * 700);
  return { gano, libre, nivel: p.nivel, seg, casco, km, estrellas: libre ? 0 : estrellasDe(p.nivel, gano, casco, seg), tope: libre ? 0 : tiempoEstrella(p.nivel), combo: num(p.combo, 0, top), tesoro: n.tesoro && p.tesoro === n.tesoro ? n.tesoro : null, gente: [{ id: 1, char: p.char, on: true, e }] };
}
