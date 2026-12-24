// Reglas de «Nave en emergencia». Corre igual en el servidor (salas) y en el navegador (solo con Lata).
// Cada quien mueve a su personaje; la nave, las fallas y los objetos los decide esta clase.
import { CUBIERTAS, PUESTOS, FUGAS, GRIETAS, CAJAS, PARES, REJILLAS, LUCES, ESCUDO } from './mapa.js';
import { paso, VEL } from './movimiento.js';
import { NIVELES, estrellasDe, tiempoEstrella } from './niveles.js';
import { pensar } from './cerebro.js';

export const TIPOS = ['fuga', 'grieta', 'fuego', 'cable'];
export const COSAS = ['saco', 'parche', 'extintor'];
export const HACER = ['reparar', 'parchar', 'apagar', 'conectar', 'levantar', 'enlazar'];
export const DURA = { reparar: 2100, parchar: 1500, apagar: 850, conectar: 2000, levantar: 2600, enlazar: 3000 };
const DANO = { fuga: .3, grieta: .48, fuego: .36, cable: .3 };
const VIDA = 2, INVULNERABLE = 1700, CAIDO = 13000;
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
const angulo = d => ((d + 540) % 360 + 360) % 360 - 180;

export class Nave {
  /** gente: [{ id, char, nick, bot }] */
  constructor({ nivel = 'n1', semilla = 1, gente = [], suave = false }) {
    this.nivel = nivel; this.N = NIVELES[nivel]; this.suave = !!suave; this.rs = semilla >>> 0 || 1;
    this.t = 0; this.av = 0; this.casco = 100; this.presion = 62; this.fase = 'juego'; this.fin = null;
    this.combo = { n: 0, t: 0, max: 0 }; this.sig = 1; this.inclina = 0; this.sacude = 0; this.sacudeDe = 0;
    this.jug = new Map(); this.fallas = []; this.cosas = []; this.rocas = []; this.pelusas = []; this.luces = []; this.enlaceP = 0;
    this.escudo = { f: 0, meta: 0, on: 0, op: 0 }; this.tesoro = null; this.hallado = null; this.eventos = [];
    this.espera = 5200; this.prox = null; this.lluvia = null; this.primera = this.N.abre || null;
    this.tesoroEn = .28 + this.azar() * .34; this.hechas = new Set(); this.grado = 0; this.olaLibre = 26000; this.halla = null; this.hallaEn = 12000;
    gente.forEach((p, i) => this.entrar(p, i));
    const n = gente.length >= 6 ? 3 : gente.length >= 3 ? 2 : 1;
    for (let i = 0; i < n; i++) this.cosas.push({ id: this.sig++, tipo: 'extintor', d: PUESTOS.extintor.d, x: PUESTOS.extintor.x, puesto: 1, q: 0 });
  }
  /** Guarda y recupera la partida completa: si el servidor se reinicia, se sigue donde iba. */
  congelar() { const { N, jug, hechas, eventos, ...o } = this; return JSON.stringify({ ...o, jug: [...jug.values()], hechas: [...hechas] }); }
  static revivir(t) { const o = JSON.parse(t), n = Object.create(Nave.prototype); return Object.assign(n, o, { N: NIVELES[o.nivel], jug: new Map(o.jug.map(p => [p.id, p])), hechas: new Set(o.hechas), eventos: [] }); }
  azar() { let t = (this.rs = (this.rs + 0x6d2b79f5) >>> 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  uno(l) { return l[Math.floor(this.azar() * l.length)]; }
  ev(e, o = {}) { this.eventos.push({ e, ...o }); }
  vaciar() { const e = this.eventos; this.eventos = []; return e; }

  /* ---------- tripulación ---------- */
  entrar({ id, char, nick = '', bot = 0, casco = '', broche = '' }, i = this.jug.size) {
    let p = this.jug.get(id);
    if (p) { p.on = true; return p; }
    const x = [640, 760, 540, 860, 480, 920, 600, 800][i % 8], d = [3, 3, 3, 3, 2, 2, 1, 1][i % 8];
    p = { id, char, nick, bot: bot ? { t: 0, meta: null, orden: null } : null, casco, broche, on: true, x, y: CUBIERTAS[d].y, d, esc: -1, vx: 0, dir: x < 700 ? 1 : -1, mov: 0, carga: null, bolsa: null, hace: null, puesto: null, vida: VIDA + (char === 'trigo' ? 1 : 0), caido: 0, inv: 0, sano: 0, ayuda: 0,
      e: { reparar: 0, sacos: 0, rebotes: 0, parches: 0, fuegos: 0, cables: 0, pelusas: 0, levantar: 0, camino: 0, caidas: 0 } };
    this.jug.set(id, p); return p;
  }
  salir(id) { const p = this.jug.get(id); if (!p) return; this.suelta(p); this.dejar(p); p.on = false; }
  get activos() { return [...this.jug.values()].filter(p => p.on); }
  /** Cuánta tripulación hay para medir la dificultad: Lata vale poco más de medio jugador. */
  get manos() { return Math.max(1, this.activos.reduce((s, p) => s + (p.bot ? .6 : 1), 0)); }
  /** Carga de trabajo según la tripulación. Con uno o dos, la nave es más paciente. */
  get carga() { const m = this.manos; return m <= 4 ? .55 + .33 * m : 1.87 + .2 * (m - 4); }
  get alivio() { return this.manos < 2.6 ? .8 : 1; }
  hay(char) { return this.activos.some(p => p.char === char); }

  /** El navegador avisa dónde está su personaje. Se acepta si el salto es creíble. */
  mover(id, x, y, d, esc, dir, mov) {
    const p = this.jug.get(id); if (!p || p.caido || p.puesto) return true;
    if (![x, y].every(Number.isFinite) || !CUBIERTAS[d]) return false;
    const dt = Math.max(60, this.t - (p.visto || 0)), max = VEL * 2.1 * dt / 1000 + 90;
    if (Math.abs(x - p.x) > max || Math.abs(y - p.y) > max + 40) { p.visto = this.t; return false; }
    p.e.camino += Math.abs(x - p.x) + Math.abs(y - p.y); p.visto = this.t;
    const c = CUBIERTAS[d]; p.x = lim(x, c.x0 - 40, c.x1 + 40); p.y = lim(y, CUBIERTAS[0].y, CUBIERTAS[3].y); p.d = d; p.esc = esc >= 0 && esc < 6 ? esc : -1; p.dir = dir < 0 ? -1 : 1; p.mov = mov | 0;
    return true;
  }

  /* ---------- qué puede hacer cada uno ---------- */
  /** Lo que haría el botón ahora mismo. Lo usan el servidor y el navegador para mostrar la etiqueta. */
  objetivo(p) {
    if (p.caido || !p.on) return null;
    if (p.puesto === 'escudo') return { hacer: 'soltarPuesto', v: 'Soltar', x: PUESTOS.escudo.x, d: 0 };
    if (p.esc >= 0) return null;
    const cerca = (o, r) => o.d === p.d && Math.abs(o.x - p.x) <= r, dist = o => Math.abs(o.x - p.x);
    const mejor = l => l.sort((a, b) => dist(a) - dist(b))[0];
    if (this.fase === 'enlace') { const l = mejor(this.luces.filter(l => cerca(l, 78) && (!l.q || l.q === p.id))); return l ? { hacer: 'enlazar', v: 'Enlazar', id: l.id, x: l.x, d: l.d } : null; }
    const caido = mejor(this.activos.filter(q => q !== p && q.caido && q.esc < 0 && cerca(q, 88)));
    if (caido) return { hacer: 'levantar', v: 'Levantar', id: caido.id, x: caido.x, d: caido.d };
    const f = t => mejor(this.fallas.filter(f => f.tipo === t && cerca(f, t === 'fuego' ? 150 : 84)));
    if (p.carga === 'saco' && cerca(PUESTOS.caldera, 108)) return { hacer: 'alimentar', v: 'Echar café', x: PUESTOS.caldera.x, d: 3 };
    if (p.carga === 'parche') { const g = f('grieta'); if (g) return { hacer: 'parchar', v: 'Parchar', id: g.id, x: g.x, d: g.d }; }
    if (p.carga === 'extintor') { const g = f('fuego'); if (g) return { hacer: 'apagar', v: 'Apagar', id: g.id, x: g.x, d: g.d }; }
    for (const c of this.fallas) if (c.tipo === 'cable') for (const l of [0, 1]) { const k = CAJAS[l ? c.b : c.a], q = l ? c.qb : c.qa; if (k.d === p.d && Math.abs(k.x - p.x) <= 80 && (!q || q === p.id)) return { hacer: 'conectar', v: 'Conectar', id: c.id, l, x: k.x, d: k.d }; }
    const g = f('fuga'); if (g) return { hacer: 'reparar', v: 'Reparar', id: g.id, x: g.x, d: g.d };
    const pe = mejor(this.pelusas.filter(q => q.e !== 3 && cerca(q, 92))); if (pe) return { hacer: 'atrapar', v: '¡Fuera!', id: pe.id, x: pe.x, d: pe.d };
    if (!p.carga) {
      const c = mejor(this.cosas.filter(c => cerca(c, 74))); if (c) return { hacer: 'tomar', v: 'Tomar', id: c.id, cosa: c.tipo, x: c.x, d: c.d };
      if (cerca(PUESTOS.sacos, 82)) return { hacer: 'sacar', v: 'Tomar', cosa: 'saco', x: PUESTOS.sacos.x, d: 2 };
      if (cerca(PUESTOS.parches, 84)) return { hacer: 'sacar', v: 'Tomar', cosa: 'parche', x: PUESTOS.parches.x, d: 1 };
    }
    if (cerca(PUESTOS.escudo, 92) && !this.escudo.op) return { hacer: 'escudo', v: 'Escudo', x: PUESTOS.escudo.x, d: 0 };
    if (p.carga) return { hacer: 'dejar', v: 'Dejar', x: p.x, d: p.d };
    return null;
  }

  accion(id, on) {
    const p = this.jug.get(id); if (!p || !p.on || p.caido || this.fin) return;
    if (!on) return this.suelta(p);
    if (p.hace) return;
    const o = this.objetivo(p); if (!o) return;
    if (HACER.includes(o.hacer)) { p.hace = { q: o.hacer, id: o.id, l: o.l }; this.marca(p, true); if (o.hacer !== 'enlazar' && o.hacer !== 'conectar') p.dir = o.x < p.x ? -1 : 1; return; }
    if (o.hacer === 'soltarPuesto') { p.puesto = null; this.escudo.op = 0; }
    else if (o.hacer === 'escudo') { p.puesto = 'escudo'; p.x = PUESTOS.escudo.x; this.escudo.op = p.id; this.escudo.meta = this.escudo.f; this.ev('puesto', { id }); }
    else if (o.hacer === 'alimentar') { p.carga = null; this.presion = Math.min(100, this.presion + 31); p.e.sacos++; this.ev('cafe', { id }); this.suma(p); }
    else if (o.hacer === 'tomar') { const i = this.cosas.findIndex(c => c.id === o.id); p.carga = this.cosas[i].tipo; this.cosas.splice(i, 1); this.ev('toma', { id, cosa: p.carga }); }
    else if (o.hacer === 'sacar') { p.carga = o.cosa; this.ev('toma', { id, cosa: o.cosa }); }
    else if (o.hacer === 'atrapar') this.atrapa(p, o.id);
    else if (o.hacer === 'dejar') this.dejar(p);
  }
  marca(p, on) {
    const h = p.hace; if (!h) return;
    if (h.q === 'conectar') { const c = this.fallas.find(f => f.id === h.id); if (c) c[h.l ? 'qb' : 'qa'] = on ? p.id : 0; }
    if (h.q === 'enlazar') { const l = this.luces.find(l => l.id === h.id); if (l) l.q = on ? p.id : 0; }
  }
  suelta(p) { if (p.hace) { this.marca(p, false); p.hace = null; } }
  dejar(p) {
    if (p.puesto) { p.puesto = null; this.escudo.op = 0; }
    if (!p.carga) return;
    const enSuSitio = (p.carga === 'saco' && p.d === 2 && Math.abs(p.x - PUESTOS.sacos.x) < 90) || (p.carga === 'parche' && p.d === 1 && Math.abs(p.x - PUESTOS.parches.x) < 90);
    if (!enSuSitio) this.cosas.push({ id: this.sig++, tipo: p.carga, d: p.d, x: p.x, puesto: 0, q: 0 });
    this.ev('deja', { id: p.id, cosa: p.carga }); p.carga = null;
  }
  /** Boldo guarda en la boca o cambia lo que lleva. Miga embiste: el impulso lo da su navegador. */
  habilidad(id) {
    const p = this.jug.get(id); if (!p || !p.on || p.caido || p.puesto || this.fin) return;
    if (p.char === 'boldo') { if (!p.carga && !p.bolsa) return; [p.carga, p.bolsa] = [p.bolsa, p.carga]; this.suelta(p); this.ev('bolsillo', { id, cosa: p.bolsa || p.carga }); }
    if (p.char === 'miga' && this.t - (p.emb || -9999) > 2600) { p.emb = this.t; p.inv = Math.max(p.inv, 650); this.ev('embiste', { id }); }
  }
  gira(id, f) { if (this.escudo.op === id && Number.isFinite(f)) this.escudo.meta = angulo(f); }
  /** Órdenes para Lata: { q: 'falla'|'caldera'|'escudo'|'ven', id } */
  orden(o) { for (const p of this.jug.values()) if (p.bot) { p.bot.orden = o; p.bot.meta = null; p.bot.t = 0; if (p.puesto && o.q !== 'escudo') { p.puesto = null; this.escudo.op = 0; } this.suelta(p); this.ev('orden', { id: p.id, q: o.q }); } }

  /** El combo crece cuando se turnan: cada arreglo tiene que venir de alguien distinto al anterior. Mientras más alto, menos espera. */
  suma(p) {
    const C = this.combo, dura = Math.max(4600 * Math.min(1, 3 / this.activos.length), 9400 - 520 * C.n) * (this.hay('pomelo') ? 1.4 : 1);
    if (C.n && C.de === p.id && this.activos.length > 1) { C.t = Math.max(C.t, dura * .6); return; }
    C.de = p.id; C.n++; C.max = Math.max(C.max, C.n); C.t = dura; if (C.n > 1) this.ev('combo', { n: C.n });
  }
  arregla(f, p) {
    this.fallas = this.fallas.filter(x => x !== f); this.casco = Math.min(100, this.casco + (f.tipo === 'fuego' ? .5 : 1.3));
    const k = { fuga: 'reparar', grieta: 'parches', fuego: 'fuegos', cable: 'cables' }[f.tipo];
    for (const q of p) q.e[k]++;
    if (f.tipo !== 'fuego' || !this.fallas.some(x => x.tipo === 'fuego' && x.d === f.d)) this.suma(p[0]);
    this.ev('listo', { tipo: f.tipo, d: f.d, x: f.x, id: p[0].id, falla: f.id, ...(f.tipo === 'cable' && { a: f.a, b: f.b }) });
  }
  golpe(p, dir, fuerte = 1) {
    if (p.inv > 0 || p.caido || this.fase !== 'juego') return;
    this.suelta(p); p.vida--; p.sano = 0; p.inv = INVULNERABLE;
    if (p.puesto) { p.puesto = null; this.escudo.op = 0; }
    if (p.vida <= 0) { this.dejar(p); p.caido = this.activos.length > 1 ? CAIDO : 7000; p.ayuda = 0; p.esc = -1; p.y = CUBIERTAS[p.d].y; p.e.caidas++; this.ev('cae', { id: p.id }); } else this.ev('golpe', { id: p.id, dir, fuerte });
  }
  levanta(p, q) { p.caido = 0; p.vida = Math.max(1, VIDA + (p.char === 'trigo' ? 1 : 0) - 1); p.inv = 2200; p.ayuda = 0; if (q) { q.e.levantar++; this.suma(q); } this.ev('sube', { id: p.id, por: q?.id || 0 }); }
  atrapa(p, id) { const i = this.pelusas.findIndex(q => q.id === id && q.e !== 3); if (i < 0) return; const q = this.pelusas[i]; q.e = 3; q.t = 0; p.e.pelusas++; this.suma(p); this.ev('atrapa', { id: p.id, d: q.d, x: q.x }); }

  /* ---------- fallas ---------- */
  nueva(f) {
    const v = { id: this.sig++, p: 0, t: 0, ...f }; this.fallas.push(v);
    this.ev('falla', { tipo: v.tipo, d: v.d, x: v.x, falla: v.id, ...(v.tipo === 'cable' && { a: v.a, b: v.b }) }); return v;
  }
  elige(tipo) {
    const libre = (d, x) => !this.fallas.some(f => f.d === d && Math.abs(f.x - x) < 60);
    if (tipo === 'fuga') { const l = FUGAS.filter(f => libre(f.d, f.x)); return l.length ? { tipo, ...this.uno(l) } : null; }
    if (tipo === 'grieta') { const l = GRIETAS.filter(f => libre(f.d, f.x)); return l.length ? { tipo, ...this.uno(l) } : null; }
    if (tipo === 'cable') { if (this.lluvia || this.rocas.some(r => !r.e)) return null; const usadas = this.fallas.filter(f => f.tipo === 'cable'); if (usadas.length >= (this.manos >= 5 ? 2 : 1)) return null; const l = PARES.filter(([a, b]) => !usadas.some(u => [u.a, u.b].some(c => c === a || c === b))); const [a, b] = this.uno(l); return { tipo, a, b, qa: 0, qb: 0, d: CAJAS[a].d, x: CAJAS[a].x }; }
    if (tipo === 'fuego') {
      if (this.fallas.filter(f => f.tipo === 'fuego').length > 1 + this.manos * .5) return null;
      for (let i = 0; i < 12; i++) { const d = Math.floor(this.azar() * 4), c = CUBIERTAS[d], x = Math.round(c.x0 + 60 + this.azar() * (c.x1 - c.x0 - 120)); if (libre(d, x) && !this.activos.some(p => p.d === d && Math.abs(p.x - x) < 130) && !(d === 3 && Math.abs(x - 700) < 120)) return { tipo, d, x }; }
    }
    return null;
  }
  sortea() {
    if (this.primera) { const t = this.primera; this.primera = null; return this.elige(t); }
    const P = Object.entries(this.N.pesos), tot = P.reduce((s, [, w]) => s + w, 0);
    for (let i = 0; i < 6; i++) { let r = this.azar() * tot; for (const [t, w] of P) { if ((r -= w) <= 0) { const f = this.elige(t); if (f) return f; break; } } }
    return this.elige('fuga');
  }
  impacto(f) {
    const y = ESCUDO.y - ESCUDO.b * Math.cos(f * Math.PI / 180) * .62, lado = Math.sin(f * Math.PI / 180) >= 0 ? 1 : -1;
    let d = 0; CUBIERTAS.forEach((c, i) => { if (Math.abs(c.y - 110 - y) < Math.abs(CUBIERTAS[d].y - 110 - y)) d = i; });
    this.casco -= 4.5 * this.alivio * this.N.dano * (this.suave ? .6 : 1); this.ev('impacto', { d, lado, f });
    const g = GRIETAS.find(g => g.d === d && g.f === lado), ya = this.fallas.some(x => x.tipo === 'grieta' && x.d === d && x.f === lado);
    if (!ya) this.nueva({ tipo: 'grieta', ...g }); else { const o = this.elige('grieta'); if (o && this.fallas.filter(x => x.tipo === 'grieta').length < 2 + this.manos) this.nueva(o); }
    for (const p of this.activos) if (p.d === d && p.esc < 0 && Math.abs(p.x - g.x) < 150) this.golpe(p, -lado);
  }

  /* ---------- un paso de tiempo ---------- */
  tick(ms) {
    if (this.fin) return;
    this.t += ms; const s = ms / 1000, N = this.N, suave = this.suave ? .62 : 1, act = this.activos;
    // robots
    for (const p of act) if (p.bot) { const [jx, jy] = pensar(this, p, ms); if (!p.hace && !p.puesto && !p.caido) { const x0 = p.x, y0 = p.y; paso(p, jx, jy, ms, { factor: p.bot.vel || .92, inclina: this.inclina * .4 }); p.e.camino += Math.abs(p.x - x0) + Math.abs(p.y - y0); } else if (p.mov) { p.mov = 0; p.vx = 0; } }
    // personas: golpes, caídas y recuperación
    const pleno = p => VIDA + (p.char === 'trigo' ? 1 : 0);
    for (const p of act) {
      if (p.inv > 0) p.inv -= ms;
      if (p.caido) { p.caido -= ms; if (p.caido <= 0) this.levanta(p, null); }
      else if (p.vida < pleno(p)) { p.sano += ms; if (p.sano > 9000) { p.vida++; p.sano = 0; this.ev('sana', { id: p.id }); } }
    }
    this.trabajos(ms, act);
    if (this.fase === 'enlace') return this.enlace(ms, act);
    // fuego: quema y se extiende
    for (const f of [...this.fallas]) {
      f.t += ms;
      if (f.tipo !== 'fuego') continue;
      for (const p of act) if (p.d === f.d && p.esc < 0 && Math.abs(p.x - f.x) < 40 && !(p.hace?.q === 'apagar')) this.golpe(p, p.x < f.x ? -1 : 1);
      if (f.t > (f.crece || 9500) && this.fallas.filter(x => x.tipo === 'fuego').length < 2 + this.manos * .9) {
        f.crece = f.t + 11000; const c = CUBIERTAS[f.d], l = [f.x - 96, f.x + 96].filter(x => x > c.x0 + 20 && x < c.x1 - 20 && !this.fallas.some(o => o.d === f.d && Math.abs(o.x - x) < 70));
        if (l.length) this.nueva({ tipo: 'fuego', d: f.d, x: this.uno(l), hijo: 1 });
      }
    }
    // daño, presión y avance
    let dano = 0, fugas = 0; for (const f of this.fallas) { const q = DANO[f.tipo] * (f.t > 3500 ? 1 : 0); dano += q; if (this.cuenta) this.cuenta[f.tipo] = (this.cuenta[f.tipo] || 0) + q * N.dano * s; if (f.tipo === 'fuga') fugas++; }
    this.casco -= dano * N.dano * this.alivio * suave * s * (N.libre ? 1 + this.grado * .06 : 1);
    this.presion = lim(this.presion - (1.35 + fugas * .5) * (this.suave ? .8 : 1) * s, 0, 100);
    const f = this.presion < 45 ? .22 + .78 * this.presion / 45 : 1 + .12 * (this.presion - 45) / 55;
    this.vel = f * (1 + .035 * Math.min(6, this.combo.n)); this.av += this.vel * s;
    if (this.combo.n && (this.combo.t -= ms) <= 0) { if (this.combo.n > 2) this.ev('comboFin', { n: this.combo.n }); this.combo.n = 0; }
    this.guion(ms, act); this.lluevePiedras(ms, act); this.mueveePelusas(ms, act); this.brilla(ms, act); this.ojea(ms, act);
    // objetos que resbalan y el extintor que vuelve solo a su gabinete
    for (const c of this.cosas) if (!c.puesto) { if (this.inclina) c.x = lim(c.x + this.inclina * 130 * s, CUBIERTAS[c.d].x0, CUBIERTAS[c.d].x1); c.q += ms; if (c.tipo === 'extintor' && c.q > 20000) { c.d = PUESTOS.extintor.d; c.x = PUESTOS.extintor.x; c.puesto = 1; this.ev('vuelve', {}); } else if (c.tipo !== 'extintor' && c.q > 30000) c.fuera = 1; }
    this.cosas = this.cosas.filter(c => !c.fuera);
    // una sola vez por misión: la reserva da un respiro cuando el casco ya casi no aguanta
    if (this.casco < 20 && !this.reserva && !N.libre) { this.reserva = 1; this.casco = 34; this.espera = Math.max(this.espera, 0) + 7000; this.lluvia = null; this.ev('reserva', {}); }
    if (this.casco <= 0) { this.casco = 0; return this.termina(false); }
    if (this.av >= N.meta) { if (N.enlace) this.abreEnlace(act); else this.termina(true); }
  }

  trabajos(ms, act) {
    for (const p of act) {
      const h = p.hace; if (!h) continue;
      const rapido = p.char === 'aji' ? 1.5 : 1, k = ms / DURA[h.q] * (p.bot ? .8 : 1);
      if (h.q === 'levantar') { const q = this.jug.get(h.id); if (!q?.caido || Math.abs(q.x - p.x) > 120) { this.suelta(p); continue; } q.ayuda += k * (p.char === 'cielo' ? 2 : 1); if (q.ayuda >= 1) { this.levanta(q, p); this.suelta(p); } continue; }
      if (h.q === 'enlazar') { if (this.fase !== 'enlace') this.suelta(p); continue; }
      const f = this.fallas.find(f => f.id === h.id);
      if (!f) {
        // el fuego de al lado se sigue apagando sin soltar el botón
        const o = h.q === 'apagar' && p.carga === 'extintor' ? this.objetivo({ ...p, hace: null }) : null;
        if (o?.hacer === 'apagar') { h.id = o.id; p.dir = o.x < p.x ? -1 : 1; } else this.suelta(p);
        continue;
      }
      if (h.q === 'conectar') {
        const c = CAJAS[h.l ? f.b : f.a]; if (p.d !== c.d || Math.abs(p.x - c.x) > 110) { this.suelta(p); continue; }
        const solo = act.filter(q => !q.caido).length < 2;
        if ((f.qa && f.qb) || solo) { if (!f.une && !solo) { f.une = 1; this.ev('une', { falla: f.id, a: f.a, b: f.b }); } f.p += k * rapido * (solo ? .8 : .5); if (f.p >= 1) { const l = act.filter(q => q.hace?.id === f.id && q.hace.q === 'conectar'); l.forEach(q => this.suelta(q)); this.arregla(f, l); } }
        continue;
      }
      if (p.d !== f.d || Math.abs(p.x - f.x) > (h.q === 'apagar' ? 190 : 120)) { this.suelta(p); continue; }
      f.p += k * rapido;
      if (f.p >= 1) { if (h.q === 'parchar') p.carga = null; const otros = act.filter(q => q.hace?.id === f.id && q !== p); this.arregla(f, [p, ...otros]); if (h.q !== 'apagar') { this.suelta(p); otros.forEach(q => this.suelta(q)); } }
    }
  }

  guion(ms, act) {
    const N = this.N, a = this.av / N.meta;
    // aviso para Nube y aparición de la próxima falla
    this.espera -= ms;
    if (!this.prox && this.espera < 5000) { this.prox = this.sortea(); if (!this.prox) this.espera = 3000; }
    if (this.espera <= 0) {
      const tope = 1.3 + this.manos * .95, fuentes = this.fallas.filter(f => !f.hijo).length;
      if (this.prox && fuentes < tope) { const p = this.prox; this.prox = null; if (!(p.tipo === 'fuego' && act.some(q => q.d === p.d && Math.abs(q.x - p.x) < 80))) this.nueva(p); }
      const ritmo = N.libre ? Math.pow(.93, this.grado) : 1.12 - .3 * Math.min(1, a);
      this.espera = N.cada * 1000 / this.carga * ritmo * (.75 + this.azar() * .5) * (this.suave ? 1.5 : 1); this.prox = null;
    }
    const una = (l, k, f) => l?.forEach((o, i) => { if (a >= o.a && !this.hechas.has(k + i)) { this.hechas.add(k + i); f(o); } });
    const caen = n => Math.max(3, Math.round(n * (.75 + .06 * this.manos) * (this.manos < 2.6 ? .84 : 1) * (this.suave ? .7 : 1)));
    una(N.lluvias, 'l', o => this.empieza('lluvia', caen(o.n))); una(N.polizones, 'p', o => this.empieza('polizones', caen(o.n))); una(N.sacudidas, 's', o => this.empieza('sacudida', o.s));
    if (N.libre && (this.olaLibre -= ms) <= 0) {
      this.grado++; this.olaLibre = Math.max(17000, 30000 - this.grado * 1200); const g = this.grado, q = this.uno(g < 2 ? ['lluvia'] : g < 4 ? ['lluvia', 'polizones'] : ['lluvia', 'polizones', 'sacudida', 'lluvia']);
      this.empieza(q, q === 'sacudida' ? 6 : caen(4 + g * .8)); this.ev('grado', { n: g });
    }
    if (this.sacude > 0) { this.sacude -= ms; const T = this.sacudeDe, u = 1 - this.sacude / T; this.inclina = this.sacude <= 0 ? 0 : Math.sin(u * Math.PI) * Math.sin(u * T / 1000 * 1.9 + this.sacudeF) ; }
  }
  empieza(q, n) {
    this.ev('alerta', { q, n });
    if (q === 'lluvia') this.lluvia = { n: (this.lluvia?.n || 0) + n, t: 900, f: (this.azar() * 2 - 1) * 90 };
    if (q === 'polizones') this.entran = { n: (this.entran?.n || 0) + n, t: 600 };
    if (q === 'sacudida') { this.sacudeDe = this.sacude = n * 1000; this.sacudeF = this.azar() < .5 ? 0 : Math.PI; }
  }
  lluevePiedras(ms, act) {
    const E = this.escudo, s = ms / 1000, luz = !this.fallas.some(f => f.tipo === 'cable'), op = E.op && this.jug.get(E.op);
    if (E.op && (!op || !op.on || op.caido || op.puesto !== 'escudo')) E.op = 0;
    E.on = lim(E.on + (E.op && luz ? 4 : -1.4) * s, 0, 1); const q = angulo(E.meta - E.f); E.f = angulo(E.f + lim(q, -330 * s, 330 * s));
    const L = this.lluvia;
    if (L && (L.t -= ms) <= 0) {
      L.t = Math.max(900, 2300 - this.manos * 90 - (this.N.libre ? this.grado * 50 : 0)); L.n--; L.f = lim(L.f + (this.azar() * 2 - 1) * 78, -118, 118);
      this.rocas.push({ id: this.sig++, f: Math.round(L.f), r: 2.3, v: .33 + this.azar() * .07, forma: Math.floor(this.azar() * 3), e: 0 }); if (L.n <= 0) this.lluvia = null;
    }
    for (const r of this.rocas) {
      const antes = r.r; r.r -= r.v * s;
      if (r.e) continue;
      if (antes > 1 && r.r <= 1 && E.on > .45 && Math.abs(angulo(r.f - E.f)) <= ESCUDO.media + 4) { r.e = 1; r.v = -.95; this.ev('rebote', { f: r.f, id: E.op }); if (op) { op.e.rebotes++; this.suma(op); } }
      else if (r.r <= .78) { r.e = 2; this.impacto(r.f); }
    }
    this.rocas = this.rocas.filter(r => r.e !== 2 && r.r < 2.6);
  }
  mueveePelusas(ms, act) {
    const s = ms / 1000, M = this.entran;
    if (M && (M.t -= ms) <= 0) { M.t = 1500 + this.azar() * 1600; M.n--; const d = Math.floor(this.azar() * 4), r = REJILLAS[d]; this.pelusas.push({ id: this.sig++, d: r.d, x: r.x, dir: 1, e: 0, t: 0, obj: null }); this.ev('polizon', { d: r.d, x: r.x }); if (M.n <= 0) this.entran = null; }
    for (const q of this.pelusas) {
      q.t += ms; const c = CUBIERTAS[q.d];
      if (q.e === 3) continue;
      // Miga las espanta al embestir
      for (const p of act) if (p.char === 'miga' && p.emb && this.t - p.emb < 420 && p.d === q.d && Math.abs(p.x - q.x) < 70) this.atrapa(p, q.id);
      if (q.e === 3) continue;
      if (q.e === 0) {
        if (!q.obj) { const l = FUGAS.filter(f => f.d === q.d && !this.fallas.some(o => o.tipo === 'fuga' && o.d === f.d && o.x === f.x)); q.obj = l.length ? { x: this.uno(l).x } : { x: c.x0 + this.azar() * (c.x1 - c.x0) }; }
        const dx = q.obj.x - q.x; q.dir = dx < 0 ? -1 : 1; q.x += lim(dx, -88 * s, 88 * s) + this.inclina * 110 * s; q.x = lim(q.x, c.x0, c.x1); if (Math.abs(dx) < 5) { q.e = 2; q.t = 0; }
      } else if (q.t > (this.suave ? 8000 : 5600)) {
        const f = FUGAS.find(f => f.d === q.d && Math.abs(f.x - q.x) < 30); if (f && !this.fallas.some(o => o.d === f.d && Math.abs(o.x - f.x) < 50)) this.nueva({ tipo: 'fuga', ...f, hijo: 1 });
        const n = (q.d + 1 + Math.floor(this.azar() * 3)) % 4; q.d = n; q.x = REJILLAS[n].x; q.e = 0; q.t = 0; q.obj = null;
      }
    }
    this.pelusas = this.pelusas.filter(q => !(q.e === 3 && q.t > 700));
  }
  brilla(ms, act) {
    const N = this.N; if (!N.tesoro || this.hallado) return;
    if (!this.tesoro) { if (this.av / N.meta >= this.tesoroEn && !this.hechas.has('t')) { this.hechas.add('t'); const d = Math.floor(this.azar() * 4), c = CUBIERTAS[d]; this.tesoro = { n: N.tesoro, d, x: Math.round(c.x0 + 40 + this.azar() * (c.x1 - c.x0 - 80)), t: this.hay('ola') ? 26000 : 15000 }; this.ev('brillo', { d, x: this.tesoro.x }); } return; }
    if ((this.tesoro.t -= ms) <= 0) { this.tesoro = null; return; }
    const p = act.find(p => !p.bot && p.d === this.tesoro.d && p.esc < 0 && !p.caido && Math.abs(p.x - this.tesoro.x) < 48);
    if (p) { this.hallado = this.tesoro.n; this.ev('tesoro', { id: p.id, n: this.tesoro.n, d: this.tesoro.d, x: this.tesoro.x }); this.tesoro = null; }
  }
  /** Buen ojo: repuestos que solo ve Ola. Cada uno que recoge repara un poco el casco. */
  ojea(ms, act) {
    if (!this.hay('ola')) { this.halla = null; return; }
    if (!this.halla) { if ((this.hallaEn -= ms) <= 0) { const d = Math.floor(this.azar() * 4), c = CUBIERTAS[d]; this.halla = { d, x: Math.round(c.x0 + 40 + this.azar() * (c.x1 - c.x0 - 80)), t: 17000 }; } return; }
    const h = this.halla; if ((h.t -= ms) <= 0) { this.halla = null; this.hallaEn = 9000; return; }
    const p = act.find(p => p.char === 'ola' && p.d === h.d && p.esc < 0 && !p.caido && Math.abs(p.x - h.x) < 48);
    if (p) { this.casco = Math.min(100, this.casco + 8); this.halla = null; this.hallaEn = 16000; this.ev('hallazgo', { id: p.id, d: h.d, x: h.x }); }
  }
  /* ---------- final: todos enlazados ---------- */
  abreEnlace(act) {
    this.fase = 'enlace'; this.fallas = []; this.rocas = []; this.pelusas = []; this.lluvia = null; this.entran = null; this.inclina = 0; this.sacude = 0; this.prox = null; this.escudo.op = 0; this.escudo.on = 0;
    for (const p of act) { p.hace = null; p.puesto = null; if (p.caido) this.levanta(p, null); }
    this.luces = LUCES.slice(0, Math.max(2, Math.min(8, act.length))).map(l => ({ id: this.sig++, ...l, q: 0 })); if (act.length < 2) this.luces.length = 1; this.ev('enlace', {});
  }
  enlace(ms, act) {
    if (this.luces.length > Math.max(1, act.length)) this.luces = this.luces.filter(l => l.q).concat(this.luces.filter(l => !l.q)).slice(0, Math.max(1, act.length));
    const todos = this.luces.every(l => l.q); this.enlaceP = lim(this.enlaceP + (todos ? ms / DURA.enlazar : -ms / 5000), 0, 1);
    if (todos && !this.unidos) this.ev('unidos', {}); this.unidos = todos;
    if (this.enlaceP >= 1) { this.ev('fragmento', {}); this.termina(true); }
  }
  termina(gano) {
    const seg = Math.round(this.t / 1000), casco = Math.max(0, Math.round(this.casco)), libre = !!this.N.libre;
    this.fin = { gano: libre ? true : gano, nivel: this.nivel, libre, seg, casco, km: Math.round(this.av * 10), estrellas: libre ? 0 : estrellasDe(this.nivel, gano, casco, seg), tope: libre ? 0 : tiempoEstrella(this.nivel), combo: this.combo.max, tesoro: this.hallado, suave: this.suave,
      gente: [...this.jug.values()].filter(p => !p.bot).map(p => ({ id: p.id, char: p.char, nick: p.nick, on: p.on, e: { ...p.e, camino: Math.round(p.e.camino) } })) };
    this.fase = 'fin'; this.ev('fin', { gano: this.fin.gano });
  }

  /* ---------- lo que viaja por la red ---------- */
  foto() {
    const r = Math.round;
    return {
      t: this.t, a: this.N.libre ? r(this.av * 10) : r(this.av / this.N.meta * 1000), c: r(this.casco * 10) / 10, p: r(this.presion), k: [this.combo.n, r(this.combo.t / 100)], f: this.fase === 'enlace' ? 1 : this.fase === 'fin' ? 2 : 0, v: r((this.vel || 1) * 100), i: r(this.inclina * 100),
      j: this.activos.map(p => [p.id, r(p.x), r(p.y), p.d, p.esc, p.dir, p.mov, p.carga ? COSAS.indexOf(p.carga) + 1 : 0, p.hace ? HACER.indexOf(p.hace.q) + 1 : 0, p.hace ? p.hace.id : 0, p.vida, p.caido > 0 ? Math.ceil(p.caido / 100) : 0, p.puesto ? 1 : 0, p.bolsa ? COSAS.indexOf(p.bolsa) + 1 : 0, p.inv > 0 ? 1 : 0, r(p.ayuda * 100)]),
      l: this.fallas.map(f => f.tipo === 'cable' ? [f.id, 3, f.d, f.x, r(f.p * 100), f.a, f.b, f.qa, f.qb] : [f.id, TIPOS.indexOf(f.tipo), f.d, f.x, r(f.p * 100), f.h || 0, f.f || 0]),
      o: this.cosas.map(c => [c.id, COSAS.indexOf(c.tipo), c.d, r(c.x), c.puesto]),
      r: this.rocas.map(q => [q.id, q.f, r(q.r * 1000), r(q.v * 1000), q.forma, q.e]),
      q: this.pelusas.map(q => [q.id, q.d, r(q.x), q.dir, q.e]),
      s: [r(this.escudo.f), r(this.escudo.on * 100), this.escudo.op], b: this.tesoro ? [this.tesoro.n, this.tesoro.d, this.tesoro.x, r(this.tesoro.t / 100)] : 0, w: this.halla ? [this.halla.d, this.halla.x, r(this.halla.t / 100)] : 0,
      n: this.prox && this.espera < 5000 ? [TIPOS.indexOf(this.prox.tipo), this.prox.d, this.prox.x, r(this.espera / 100), this.prox.b === undefined ? -1 : this.prox.b] : 0,
      z: this.luces.map(l => [l.id, l.d, l.x, l.q]), e: r(this.enlaceP * 100), g: this.grado, h: this.hallado || 0,
    };
  }
}

/** Un título simpático para cada uno, según lo que más hizo. */
export function premios(gente) {
  const T = { sacos: ['Barista estelar', n => `${n} sacos de café`], reparar: ['Manos de acero', n => `${n} fugas selladas`], rebotes: ['Muro humano', n => `${n} piedras devueltas`], parches: ['Doctor del casco', n => `${n} parches puestos`], fuegos: ['Apaga todo', n => `${n} llamas apagadas`], cables: ['Hilo firme', n => `${n} cables unidos`], pelusas: ['Cazapelusas', n => `${n} polizones fuera`], levantar: ['Buen corazón', n => `levantó a ${n}`] };
  const peso = { sacos: 1.5, reparar: 1.1, rebotes: .8, parches: 1.3, fuegos: .6, cables: 1.5, pelusas: 1, levantar: 2 }, usados = new Set(), sal = {};
  const pares = gente.flatMap(p => Object.keys(T).map(k => ({ p, k, v: (p.e[k] || 0) * peso[k] }))).filter(o => o.v > 0).sort((a, b) => b.v - a.v);
  for (const o of pares) if (!sal[o.p.id] && !usados.has(o.k)) { sal[o.p.id] = [T[o.k][0], T[o.k][1](o.p.e[o.k])]; usados.add(o.k); }
  for (const p of gente) sal[p.id] ||= p.e.camino > 6000 ? ['Pies ligeros', `${Math.round(p.e.camino / 100)} metros corridos`] : ['Buen ánimo', 'siempre presente'];
  return sal;
}
