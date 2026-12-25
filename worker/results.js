// Guarda una partida terminada y reparte estrellas, logros, tesoros y totales. Lo usan las salas y el modo solitario.
import { inArray } from "drizzle-orm";
import { database } from "./db.js";
import { users, progress, unlocks, matches, matchPlayers } from "./schema.js";
import { build } from "./account.js";
import { logrosDe, CASCOS } from "../shared/logros.js";
import { NIVELES } from "../shared/mundos.js";

export async function saveMatch(env, mode, r, people) {
  // people: [{ user, id, char }]; r = resultado de la partida
  const db = await database(env), now = Date.now(), id = crypto.randomUUID(), ids = [...new Set(people.map((p) => p.user))];
  if (!ids.length || !NIVELES[r.nivel]) return {};
  const [us, ps, ks] = await db.batch([db.select().from(users).where(inArray(users.id, ids)), db.select().from(progress).where(inArray(progress.user, ids)), db.select().from(unlocks).where(inArray(unlocks.user, ids))]);
  const team = us.map((u) => u.nick).join(", ").slice(0, 160), out = {};
  const ops = [db.insert(matches).values({ id, mode, level: r.nivel, won: r.gano ? 1 : 0, stars: r.estrellas, secs: r.seg, hull: r.casco, km: r.km, players: people.length, team, at: now })];
  for (const u of us) {
    const me = people.find((p) => p.user === u.id), row = r.gente.find((g) => g.id === me.id) || { e: {} };
    const before = build(ps.filter((p) => p.user === u.id), ks.filter((k) => k.user === u.id)), st = JSON.parse(u.stats || "{}");
    for (const [k, v] of Object.entries(row.e)) st[k] = (st[k] || 0) + v;
    st.partidas = (st.partidas || 0) + 1; st.minutos = Math.round(((st.minutos || 0) + r.seg / 60) * 10) / 10; if (r.gano && !r.libre) st.ganadas = (st.ganadas || 0) + 1; if (r.libre) { const k = r.nivel === "libre" ? "mejorKm" : "mejorTurno"; st[k] = Math.max(st[k] || 0, r.km); }
    st["con_" + me.char] = (st["con_" + me.char] || 0) + 1;
    const old = before.avance[mode]?.[r.nivel], avance = structuredClone(before.avance);
    if (r.gano || r.libre) {
      const p = { user: u.id, mode, level: r.nivel, stars: Math.max(old?.e || 0, r.estrellas), best: r.libre ? Math.max(old?.m || 0, r.km) : Math.min(old?.m || 1e9, r.seg), plays: (old?.v || 0) + 1, at: now };
      (avance[mode] ||= {})[r.nivel] = { e: p.stars, m: p.best, v: p.plays };
      ops.push(db.insert(progress).values(p).onConflictDoUpdate({ target: [progress.user, progress.mode, progress.level], set: p }));
    }
    const tesoro = r.tesoro && !before.tesoros.includes(r.tesoro) ? r.tesoro : null, tesoros = tesoro ? [...before.tesoros, tesoro] : before.tesoros;
    if (tesoro) ops.push(db.insert(unlocks).values({ user: u.id, kind: "tesoro", item: tesoro, at: now }).onConflictDoNothing());
    const nuevos = logrosDe({ r, yo: { ...row, char: me.char }, st, modo: mode, avance, tesoros }).filter((l) => !before.logros.includes(l));
    for (const l of nuevos) ops.push(db.insert(unlocks).values({ user: u.id, kind: "logro", item: l, at: now }).onConflictDoNothing());
    ops.push(db.update(users).set({ stats: JSON.stringify(st), seen: now }).where(inArray(users.id, [u.id])), db.insert(matchPlayers).values({ match: id, user: u.id, char: me.char, stats: JSON.stringify(row.e), at: now }).onConflictDoNothing());
    const after = build(Object.entries(avance).flatMap(([m, l]) => Object.entries(l).map(([k, v]) => ({ mode: m, level: k, stars: v.e, best: v.m, plays: v.v }))), []);
    out[u.id] = { antes: before.estrellas, estrellas: after.estrellas, record: r.libre ? r.km > (old?.m || 0) : r.gano && r.seg < (old?.m || 1e9), logros: nuevos, tesoro, cascos: Object.entries(CASCOS).filter(([, c]) => c.pide > before.estrellas && c.pide <= after.estrellas).map(([k]) => k) };
  }
  for (let i = 0; i < ops.length; i += 80) await db.batch(ops.slice(i, i + 80));
  return out;
}
