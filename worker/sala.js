// Una sala = un Durable Object: reúne a la tripulación, lleva la partida y reparte lo que pasa.
import { DurableObject } from "cloudflare:workers";
import { and, eq } from "drizzle-orm";
import { database } from "./db.js";
import { users } from "./schema.js";
import { saveMatch } from "./results.js";
import { Nave, premios } from "../shared/nave/simulacion.js";
import { NIVELES, ORDEN } from "../shared/nave/niveles.js";
import { LISTA, PERSONAJES } from "../shared/personajes.js";
import { GESTOS } from "../shared/gestos.js";

const MAX = 8, STEP = 50, COUNTDOWN = 3600, IDLE = 3 * 3600 * 1000, ALONE = 45000, SCENE = 90000, LATA = 100;

export class Sala extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.rate = new WeakMap(); this.nave = null; this.timer = null;
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
    ctx.blockConcurrencyWhile(async () => {
      this.s = (await ctx.storage.get("s")) || null;
      // Si el servidor se reinició a mitad de partida, se sigue desde la última copia.
      if (this.s?.fase === "juego") { const t = await ctx.storage.get("nave"); if (t) { this.nave = Nave.revivir(t); this.start(Date.now() + 1500); } else this.s.fase = "lobby"; }
      if (this.s?.fase === "escena" || this.s?.fase === "cuenta") this.s.fase = "lobby";
    });
  }
  save() { this.ctx.storage.put("s", this.s); }

  /* ---------- lo que pide el Worker ---------- */
  open(code, { nivel }) {
    if (this.s) return false;
    this.s = { codigo: code, creada: Date.now(), fase: "lobby", host: null, nivel: nivel || "n1", suave: 0, lata: 0, gente: {}, sig: 1, vetados: [], vistos: [], jugadas: 0 };
    this.save(); this.ctx.storage.setAlarm(Date.now() + IDLE); return true;
  }
  info() {
    if (!this.s) return { existe: false };
    const on = this.online(), h = this.s.gente[this.s.host] || Object.values(this.s.gente)[0];
    return { existe: true, codigo: this.s.codigo, gente: on.length, max: MAX, fase: this.s.fase, anfitrion: h ? { nick: h.nick, char: h.char } : null };
  }
  async alarm() {
    if (this.ctx.getWebSockets().length) return this.ctx.storage.setAlarm(Date.now() + IDLE);
    await this.ctx.storage.deleteAll(); this.s = null; this.stop();
  }

  /* ---------- entrar ---------- */
  fetch(request) {
    if (request.headers.get("upgrade") !== "websocket") return new Response("Se esperaba WebSocket", { status: 426 });
    const [client, server] = Object.values(new WebSocketPair()), out = new Response(null, { status: 101, webSocket: client });
    // El rechazo viaja como cierre del WebSocket: así el navegador sabe el motivo.
    const refuse = (code, why) => { server.accept(); server.close(code, why); return out; };
    if (!this.s) return refuse(4004, "La sala no existe");
    const u = JSON.parse(decodeURIComponent(request.headers.get("x-cooperium") || "null")); if (!u) return refuse(4001, "Sin sesión");
    if (this.s.vetados.includes(u.id)) return refuse(4003, "No puedes entrar a esta sala");
    const others = this.online().filter((o) => o.uid !== u.id); if (others.length >= MAX) return refuse(4005, "La sala está llena");
    for (const ws of this.ctx.getWebSockets()) if (ws.deserializeAttachment()?.uid === u.id) { ws.serializeAttachment({ uid: null }); ws.close(4009, "Abierta en otra parte"); }
    const s = this.s, taken = new Set(others.map((o) => s.gente[o.uid]?.char)), old = s.gente[u.id];
    let char = old?.char || u.char; if (taken.has(char)) char = LISTA.find((c) => !taken.has(c));
    s.gente[u.id] = { id: old?.id || s.sig++, nick: u.nick, code: u.code, char, casco: u.casco, broche: u.broche, estrellas: u.estrellas, listo: 0, llego: old?.llego || Date.now() };
    // quien se fue hace rato deja su lugar en la lista
    for (const id in s.gente) if (id !== u.id && !others.some((o) => o.uid === id) && Object.keys(s.gente).length > 16) delete s.gente[id];
    if (!s.host || !this.online().some((o) => o.uid === s.host)) s.host = others.length && s.gente[s.host] && others.some((o) => o.uid === s.host) ? s.host : others[0]?.uid || u.id;
    this.ctx.acceptWebSocket(server); server.serializeAttachment({ uid: u.id });
    this.save(); this.ctx.storage.setAlarm(Date.now() + IDLE); this.presence(u.id, s.codigo);
    const p = s.gente[u.id];
    if (this.nave && !this.nave.fin) { this.nave.entrar({ id: p.id, char: p.char, nick: p.nick, casco: p.casco, broche: p.broche }); this.roster(); this.send(server, this.startMessage(p.id)); }
    else { this.roster(); if (s.fase === "escena") this.send(server, { t: "escena", nivel: s.nivel }); }
    return out;
  }
  presence(uid, room) {
    this.ctx.waitUntil((async () => { const db = await database(this.env); await db.update(users).set(room ? { sala: room, seen: Date.now() } : { sala: null }).where(room ? eq(users.id, uid) : and(eq(users.id, uid), eq(users.sala, this.s?.codigo || ""))); })().catch((e) => console.error(e)));
  }

  /* ---------- mensajes ---------- */
  online() { const seen = new Set(), l = []; for (const ws of this.ctx.getWebSockets()) { if (ws.readyState !== 1) continue; const uid = ws.deserializeAttachment()?.uid; if (uid && !seen.has(uid)) { seen.add(uid); l.push({ ws, uid }); } } return l; }
  send(ws, m) { try { ws.send(typeof m === "string" ? m : JSON.stringify(m)); } catch {} }
  all(m) { const t = JSON.stringify(m); for (const { ws } of this.online()) this.send(ws, t); }
  roster() {
    const s = this.s, on = this.online(), set = new Set(on.map((o) => o.uid));
    if (!set.has(s.host) && on.length) { s.host = on.slice().sort((a, b) => s.gente[a.uid].llego - s.gente[b.uid].llego)[0].uid; this.save(); }
    const gente = Object.entries(s.gente).filter(([u]) => set.has(u)).sort((a, b) => a[1].id - b[1].id).map(([u, p]) => ({ id: p.id, nick: p.nick, code: p.code, char: p.char, casco: p.casco, broche: p.broche, estrellas: p.estrellas, listo: p.listo, host: u === s.host ? 1 : 0, visto: s.vistos.includes(p.id) ? 1 : 0 }));
    for (const { ws, uid } of on) this.send(ws, { t: "sala", codigo: s.codigo, fase: s.fase, nivel: s.nivel, suave: s.suave, lata: s.lata, yo: s.gente[uid].id, gente });
  }

  async webSocketMessage(ws, raw) {
    const uid = ws.deserializeAttachment()?.uid, s = this.s, me = uid && s?.gente[uid]; if (!me || typeof raw !== "string" || raw.length > 600) return;
    // tope por conexión: lo normal son 15 por segundo
    const now = Date.now(), r = this.rate.get(ws) || { t: now, n: 0 }; if (now - r.t > 1000) { r.t = now; r.n = 0; } this.rate.set(ws, r); if (++r.n > 60) return;
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (Array.isArray(m)) return this.play(ws, me, m);
    const host = uid === s.host, lobby = s.fase === "lobby";
    switch (m?.t) {
      case "char": if (!lobby || !PERSONAJES[m.char] || this.online().some((o) => o.uid !== uid && s.gente[o.uid].char === m.char)) return this.roster(); me.char = m.char; me.listo = 0; break;
      case "listo": if (!lobby) return; me.listo = m.si ? 1 : 0; break;
      case "traje": me.casco = String(m.casco || me.casco).slice(0, 12); me.broche = String(m.broche || me.broche).slice(0, 12); break;
      case "nivel": if (!host || !lobby || !NIVELES[m.nivel]) return; s.nivel = m.nivel; break;
      case "ajuste": if (!host || !lobby) return; if (m.suave !== undefined) s.suave = m.suave ? 1 : 0; if (m.lata !== undefined) s.lata = m.lata ? 1 : 0; break;
      case "empezar": if (!host || !lobby || this.online().some((o) => o.uid !== uid && !s.gente[o.uid].listo)) return; return this.scene(m.directo);
      case "visto": if (s.fase !== "escena") return; if (!s.vistos.includes(me.id)) s.vistos.push(me.id); this.roster(); if (this.online().every((o) => s.vistos.includes(s.gente[o.uid].id))) this.launch(); return;
      case "saltar": if (host && s.fase === "escena") this.launch(); return;
      case "abandonar": if (host && this.nave) { this.stop(); this.nave = null; s.fase = "lobby"; this.idle(); this.all({ t: "cortada" }); } break;
      case "gesto": if (!GESTOS[m.g] || now - (this.lastGesture?.[me.id] || 0) < 900) return; (this.lastGesture ||= {})[me.id] = now; return this.all({ t: "gesto", id: me.id, g: m.g });
      case "sacar": { if (!host) return; const o = Object.entries(s.gente).find(([u, p]) => p.id === m.id && u !== uid); if (!o) return; s.vetados = [...s.vetados, o[0]].slice(-40); for (const c of this.online()) if (c.uid === o[0]) c.ws.close(4003, "Te sacaron de la sala"); this.nave?.salir(o[1].id); delete s.gente[o[0]]; break; }
      case "mando": { if (!host) return; const o = this.online().find((c) => s.gente[c.uid].id === m.id); if (o) s.host = o.uid; break; }
      default: return;
    }
    this.save(); this.roster();
  }
  /** Lo que se juega viaja en listas cortas: ["m", x, y, cubierta, escalera, lado, paso]. */
  play(ws, me, m) {
    if (m[0] === "p") return this.send(ws, JSON.stringify(["p", m[1]]));
    const n = this.nave; if (!n || n.fin || Date.now() < this.from) return;
    if (m[0] === "m") { if (!n.mover(me.id, +m[1], +m[2], m[3] | 0, m[4] | 0, m[5] | 0, m[6] | 0)) { const p = n.jug.get(me.id); if (p) this.send(ws, JSON.stringify(["c", Math.round(p.x), Math.round(p.y), p.d, p.esc])); } }
    else if (m[0] === "a") n.accion(me.id, !!m[1]);
    else if (m[0] === "h") n.habilidad(me.id);
    else if (m[0] === "g") n.gira(me.id, +m[1]);
    else if (m[0] === "o" && this.s.lata && ["falla", "caldera", "escudo", "ven"].includes(m[1])) n.orden({ q: m[1], id: m[2] | 0 });
  }

  /* ---------- la partida ---------- */
  idle() { for (const p of Object.values(this.s.gente)) p.listo = 0; this.s.vistos = []; }
  scene(direct) {
    const s = this.s; if (direct || s.nivel === "libre") return this.launch();
    s.fase = "escena"; s.vistos = []; this.save(); this.roster(); this.all({ t: "escena", nivel: s.nivel });
    clearTimeout(this.sceneTimer); this.sceneTimer = setTimeout(() => { if (this.s?.fase === "escena") this.launch(); }, SCENE);
  }
  launch() {
    clearTimeout(this.sceneTimer); const s = this.s, crew = this.online().map((o) => s.gente[o.uid]); if (!crew.length) return;
    const gente = crew.map((p) => ({ id: p.id, char: p.char, nick: p.nick, casco: p.casco, broche: p.broche })); if (s.lata) gente.push({ id: LATA, char: "lata", nick: "Lata", bot: 1 });
    this.nave = new Nave({ nivel: s.nivel, semilla: crypto.getRandomValues(new Uint32Array(1))[0], gente, suave: !!s.suave });
    s.fase = "juego"; s.jugadas++; this.save(); this.start(Date.now() + COUNTDOWN);
    for (const { ws, uid } of this.online()) this.send(ws, this.startMessage(s.gente[uid].id)); this.roster();
  }
  startMessage(id) { const n = this.nave; return { t: "inicio", nivel: n.nivel, suave: n.suave ? 1 : 0, yo: id, en: Math.max(0, this.from - Date.now()), gente: n.activos.map((p) => ({ id: p.id, char: p.char, nick: p.nick, casco: p.casco, broche: p.broche })), foto: n.foto() }; }
  start(from) { this.stop(); this.from = from; this.last = from; this.k = 0; this.empty = 0; this.timer = setInterval(() => { try { this.step(); } catch (e) { console.error(e); } }, STEP); }
  stop() { if (this.timer) clearInterval(this.timer); this.timer = null; }
  step() {
    const now = Date.now(), n = this.nave; if (!n) return this.stop(); if (now < this.from) return;
    if (!this.online().length) { // nadie conectado: la nave espera un momento antes de rendirse
      this.last = now; this.empty ||= now; if (now - this.empty > ALONE) { this.stop(); this.nave = null; this.s.fase = "lobby"; this.idle(); this.save(); this.ctx.storage.delete("nave"); } return;
    }
    this.empty = 0; let k = Math.min(6, Math.floor((now - this.last) / STEP)); if (k > 5) this.last = now; else this.last += k * STEP;
    while (k-- > 0 && !n.fin) { n.tick(STEP); this.k++; }
    const ev = n.vaciar();
    if (ev.length || this.k % 2 === 0) this.all(ev.length ? { ...n.foto(), ev } : n.foto()); // una foto se reconoce porque su t es un número
    if (this.k % 80 === 0) this.ctx.storage.put("nave", n.congelar());
    if (n.fin) this.finish();
  }
  async finish() {
    this.stop(); const n = this.nave, r = n.fin, s = this.s; this.nave = null; this.ctx.storage.delete("nave");
    const crew = Object.entries(s.gente).map(([user, p]) => ({ user, id: p.id, char: r.gente.find((g) => g.id === p.id)?.char })).filter((p) => p.char && r.gente.some((g) => g.id === p.id && g.on));
    let own = {}; try { own = await saveMatch(this.env, crew.length > 1 ? "coop" : "solo", r, crew); } catch (e) { console.error("No se guardó la partida", e); own = null; }
    const titles = premios(r.gente);
    for (const { ws, uid } of this.online()) { const o = own?.[uid]; if (o) s.gente[uid].estrellas = o.estrellas; this.send(ws, { t: "fin", r, premios: titles, tuyo: o || null, guardada: !!own }); }
    s.fase = "lobby"; this.idle(); if (r.gano && !r.libre) s.nivel = ORDEN[ORDEN.indexOf(r.nivel) + 1] || r.nivel;
    this.save(); this.roster();
  }

  /* ---------- salir ---------- */
  async webSocketClose(ws, code) { try { ws.close(code === 1006 || code === 1005 ? 1000 : code); } catch {} this.left(ws); }
  async webSocketError(ws) { this.left(ws); }
  left(ws) {
    const uid = ws.deserializeAttachment()?.uid; if (!uid || !this.s) return; ws.serializeAttachment({ uid: null });
    if (this.online().some((o) => o.uid === uid)) return;
    const p = this.s.gente[uid]; if (p) { p.listo = 0; this.nave?.salir(p.id); }
    this.presence(uid, null); this.save(); this.roster();
    if (this.s.fase === "escena" && this.online().length && this.online().every((o) => this.s.vistos.includes(this.s.gente[o.uid].id))) this.launch();
  }
}
