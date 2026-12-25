// Reglas de «Cocina de locos». Corre igual en el servidor (salas) y en el navegador (solo con Lata).
// Cada quien mueve a su personaje; los pedidos, las ollas y todo lo que hay en los mesones lo decide esta clase.
import { PUESTOS, DE, SUELO, CARRILES, LUCES, cajaDe } from './mapa.js';
import { paso, choca, VEL } from './movimiento.js';
import { NIVELES } from './niveles.js';
import { RECETAS, INGREDIENTES, crudo, preparado, base, esPlato, contenido, servido, junta, cabe, recetaDe } from './recetas.js';
import { pensar } from './cerebro.js';

export const HACER = ['picar', 'lavar', 'apagar', 'levantar', 'enlazar'];
export const DURA = { picar: 1500, lavar: 1300, apagar: 1100, levantar: 2600, enlazar: 4200 };
export const COCCION = 8500, AGUANTA = 13000, ALCANCE = 116;
const VIDA = 2, INVULNERABLE = 1700, CAIDO = 12000;
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
const guarda = t => t === 'tabla' || t === 'meson', cuece = t => t === 'olla' || t === 'horno';

/** Lo que haría el botón ahora mismo. S puede ser la cocina de verdad o el espejo que lleva el navegador. */
export function objetivo(S, p) {
  if (p.caido || !p.on) return null;
  const d = o => Math.hypot(o.x - p.x, o.y - p.y), cerca = (o, r = ALCANCE) => d(o) <= r, mejor = l => l.sort((a, b) => d(a) - d(b))[0], c = p.carga;
  if (S.fase === 'enlace') { const l = mejor(S.luces.filter(l => cerca(l, 92) && (!l.q || l.q === p.id))); return l ? { hacer: 'enlazar', v: 'Revolver', id: l.id, x: l.x, y: l.y } : null; }
  const caido = mejor(S.activos.filter(q => q !== p && q.id !== p.id && q.caido && cerca(q, 100))); if (caido) return { hacer: 'levantar', v: 'Levantar', id: caido.id, x: caido.x, y: caido.y };
  if (c === 'extintor') { const f = mejor(S.fuegos.map(f => ({ ...f, x: PUESTOS[f.st].x, y: PUESTOS[f.st].y })).filter(f => cerca(f, 185))); if (f) return { hacer: 'apagar', v: 'Apagar', id: f.id, x: f.x, y: f.y }; }
  const g = mejor(S.gaviotas.filter(g => g.e === 1).map(g => ({ id: g.id, x: PUESTOS[g.st].x, y: PUESTOS[g.st].y })).filter(g => cerca(g, 126))); if (g) return { hacer: 'espantar', v: '¡Fuera!', id: g.id, x: g.x, y: g.y };
  const L = PUESTOS.filter(q => cerca(q)).sort((a, b) => d(a) - d(b)); let aviso = null;
  for (const q of L) { const u = uso(S, p, q, c); if (!u) continue; if (u.hacer === 'nada') { aviso ||= { ...u, id: q.id, x: q.x, y: q.y }; continue; } return { ...u, id: q.id, x: q.x, y: q.y }; }
  if (!c) { const o = mejor(S.suelo.filter(o => cerca(o, 84))); if (o) return { hacer: 'recoger', v: 'Tomar', id: o.id, x: o.x, y: o.y }; }
  if (aviso) return aviso; return c ? { hacer: 'dejar', v: 'Dejar', x: p.x, y: p.y } : null;
}
function uso(S, p, q, c) {
  const e = S.e[q.id] || {}, arde = S.fuegos.some(f => f.st === q.id); if (arde) return null;
  switch (q.tipo) {
    case 'caja': return !c && S.hay.includes(q.ing) ? { hacer: 'sacar', v: 'Tomar' } : c === q.ing ? { hacer: 'devolver', v: 'Devolver' } : null;
    case 'platos': return !c && S.limpios > 0 ? { hacer: 'plato', v: 'Plato' } : c === 'plato' ? { hacer: 'devolver', v: 'Devolver' } : null;
    case 'olla': case 'horno': {
      if (e.l) return c === 'plato' ? { hacer: 'servir', v: 'Servir' } : { hacer: 'nada', v: 'Trae un plato' };
      const lleno = (e.c || []).length >= 2; if (preparado(c) && !lleno && cabe(q.tipo, e.c || [], base(c))) return { hacer: 'echar', v: 'Echar' };
      if (crudo(c) && Object.values(RECETAS).some(r => r.en === q.tipo && r.de.includes(c))) return { hacer: 'nada', v: 'Pícalo antes' }; return null; }
    case 'tabla': case 'meson': {
      if (!e.i) return c && c !== 'extintor' && !c.startsWith('sucio') && (q.tipo === 'meson' || !esPlato(c)) ? { hacer: 'poner', v: 'Poner' } : null;
      if (c) { if (junta(c, e.i) || junta(e.i, c)) return { hacer: 'juntar', v: 'Servir' }; return null; }
      if (q.tipo === 'tabla' && crudo(e.i)) return { hacer: 'picar', v: 'Picar' }; return { hacer: 'tomar', v: 'Tomar' }; }
    case 'fregadero': return c?.startsWith('sucio') ? { hacer: 'remojar', v: 'Al agua' } : !c && S.fregar > 0 ? { hacer: 'lavar', v: 'Lavar' } : null;
    case 'retorno': return !c && S.sucios > 0 ? { hacer: 'sucios', v: 'Tomar' } : null;
    case 'ventana': { const r = servido(c); return r ? S.pedidos.some(o => o.r === r) ? { hacer: 'entregar', v: '¡Sale!' } : { hacer: 'nada', v: 'Nadie lo pidió' } : esPlato(c) ? { hacer: 'nada', v: contenido(c) ? 'Falta algo' : 'Está vacío' } : null; }
    case 'basura': return c && c !== 'extintor' && c !== 'plato' && !c.startsWith('sucio') ? { hacer: 'botar', v: 'Botar' } : null;
    case 'extintor': return !c && S.ext ? { hacer: 'extintor', v: 'Tomar' } : c === 'extintor' ? { hacer: 'colgar', v: 'Colgar' } : null;
  }
  return null;
}

export class Cocina {
  /** gente: [{ id, char, nick, bot }] */
  constructor({ nivel = 'c1', semilla = 1, gente = [], suave = false }) {
    this.nivel = nivel; this.N = NIVELES[nivel]; this.suave = !!suave; this.rs = semilla >>> 0 || 1;
    this.t = 0; this.casco = 100; this.fase = 'juego'; this.fin = null; this.servidos = 0; this.puntos = 0;
    this.combo = { n: 0, t: 0, max: 0 }; this.sig = 1; this.inclina = 0; this.sacude = 0; this.sacudeDe = 0;
    this.jug = new Map(); this.e = PUESTOS.map(() => ({ i: null, c: [], p: 0, l: 0, t: 0 })); this.suelo = []; this.fuegos = []; this.gaviotas = []; this.rodantes = []; this.luces = []; this.enlaceP = 0;
    this.pedidos = []; this.prox = null; this.espera = 1400; this.vuelven = []; this.sucios = 0; this.fregar = 0; this.ext = 1;
    this.tesoro = null; this.hallado = null; this.eventos = []; this.hechas = new Set(); this.grado = 0; this.olaLibre = 30000; this.halla = null; this.hallaEn = 14000; this.tesoroEn = .25 + this.azar() * .35;
    gente.forEach((p, i) => this.entrar(p, i));
    this.hay = [...new Set(Object.keys(this.N.carta).flatMap(r => RECETAS[r].de))];
    this.meta = this.N.libre ? Infinity : Math.max(4, Math.round(this.N.platos * this.carga / 1.08 * (this.manos > 2.6 ? .92 : 1)));
    this.limpios = this.manos < 2.6 ? 4 : this.manos < 5 ? 5 : 7;
  }
  /** Guarda y recupera la partida completa: si el servidor se reinicia, se sigue donde iba. */
  congelar() { const { N, jug, hechas, eventos, _a, meta, ...o } = this; return JSON.stringify({ ...o, meta: meta === Infinity ? null : meta, jug: [...jug.values()], hechas: [...hechas] }); }
  static revivir(t) { const o = JSON.parse(t), n = Object.create(Cocina.prototype); return Object.assign(n, o, { N: NIVELES[o.nivel], meta: o.meta ?? Infinity, jug: new Map(o.jug.map(p => [p.id, p])), hechas: new Set(o.hechas), eventos: [] }); }
  azar() { let t = (this.rs = (this.rs + 0x6d2b79f5) >>> 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  uno(l) { return l[Math.floor(this.azar() * l.length)]; }
  ev(e, o = {}) { this.eventos.push({ e, ...o }); }
  vaciar() { const e = this.eventos; this.eventos = []; return e; }

  /* ---------- equipo ---------- */
  entrar({ id, char, nick = '', bot = 0, casco = '', broche = '' }, i = this.jug.size) {
    let p = this.jug.get(id); if (p) { p.on = true; return p; }
    const [x, y] = [[520, 940], [680, 940], [400, 960], [800, 960], [420, 620], [780, 620], [560, 610], [660, 1010]][i % 8];
    p = { id, char, nick, bot: bot ? { t: 0, meta: null, orden: null, ...(char === 'lata' && { lento: 620, vel: .76 }) } : null, casco, broche, on: true, x, y, vx: 0, vy: 0, dir: x < 600 ? 1 : -1, mov: 0, carga: null, bolsa: null, hace: null, apr: 0, vida: VIDA + (char === 'trigo' ? 1 : 0), caido: 0, inv: 0, sano: 0, ayuda: 0,
      e: { picar: 0, platos: 0, lavados: 0, ollas: 0, gaviotas: 0, fuegos: 0, levantar: 0, camino: 0, caidas: 0 } };
    this.jug.set(id, p); return p;
  }
  salir(id) { const p = this.jug.get(id); if (!p) return; this.suelta(p); this.dejar(p); if (p.bolsa) { p.carga = p.bolsa; p.bolsa = null; this.dejar(p); } p.on = false; }
  get activos() { return [...this.jug.values()].filter(p => p.on); }
  /** Cuántas manos hay para medir la dificultad: Lata vale poco más de medio jugador. */
  get manos() { return Math.max(1, this.activos.reduce((s, p) => s + (p.bot ? .6 : 1), 0)); }
  get carga() { const m = this.manos; return m <= 4 ? .55 + .33 * m : 1.87 + .2 * (m - 4); }
  get av() { return this.meta === Infinity ? 0 : this.servidos / this.meta; }
  hay_(char) { return this.activos.some(p => p.char === char); }

  /** El navegador avisa dónde está su personaje. Se acepta si el salto es creíble. */
  mover(id, x, y, d, esc, dir, mov) {
    const p = this.jug.get(id); if (!p || p.caido) return true; if (![x, y].every(Number.isFinite)) return false;
    const dt = Math.max(60, this.t - (p.visto || 0)), max = VEL * 2.2 * dt / 1000 + 90; p.visto = this.t;
    if (Math.hypot(x - p.x, y - p.y) > max) return false;
    x = lim(x, SUELO.x0, SUELO.x1); y = lim(y, SUELO.y0, SUELO.y1); if (choca(x, y)) return Math.hypot(x - p.x, y - p.y) < 60;
    p.e.camino += Math.hypot(x - p.x, y - p.y); p.x = x; p.y = y; p.dir = dir < 0 ? -1 : 1; p.mov = mov ? 1 : 0; return true;
  }
  objetivo(p) { return objetivo(this, p); }

  accion(id, on) {
    const p = this.jug.get(id); if (!p || !p.on || p.caido || this.fin) return; p.apr = on ? 1 : 0;
    if (!on) return this.suelta(p); if (p.hace) return;
    const o = objetivo(this, p); if (!o) return;
    if (HACER.includes(o.hacer)) { p.hace = { q: o.hacer, id: o.id }; if (o.hacer === 'enlazar') { const l = this.luces.find(l => l.id === o.id); if (l) l.q = p.id; } p.dir = o.x < p.x - 8 ? -1 : o.x > p.x + 8 ? 1 : p.dir; return; }
    const e = this.e[o.id], toma = c => { p.carga = c; this.ev('toma', { id, c }); }, pon = q => this.ev(q, { id, st: o.id });
    switch (o.hacer) {
      case 'nada': this.ev('nada', { id }); break;
      case 'sacar': toma(PUESTOS[o.id].ing); break;
      case 'plato': this.limpios--; toma('plato'); break;
      case 'devolver': if (p.carga === 'plato') this.limpios++; p.carga = null; pon('deja'); break;
      case 'poner': e.i = p.carga; e.p = 0; p.carga = null; pon('deja'); break;
      case 'tomar': { const c = e.i; e.i = null; e.p = 0; toma(c); break; }
      case 'recoger': { const i = this.suelo.findIndex(s => s.id === o.id), c = this.suelo[i].c; this.suelo.splice(i, 1); toma(c); break; }
      case 'echar': e.c.push(base(p.carga)); p.carga = null; p.e.ollas++; this.ev('echa', { id, st: o.id, lleno: e.c.length > 1 ? 1 : 0 }); if (e.c.length > 1) { e.p = 0; this.suma(p); } break;
      case 'servir': { const r = recetaDe(PUESTOS[o.id].tipo, e.c); e.c = []; e.l = 0; e.p = 0; e.t = 0; p.carga = 'plato:' + r; this.ev('sirve', { id, st: o.id, r }); break; }
      case 'juntar': { const j = junta(p.carga, e.i); if (j) { p.carga = j; e.i = null; e.p = 0; } else { e.i = junta(e.i, p.carga); p.carga = null; } this.ev('sirve', { id, st: o.id, r: servido(j || e.i) || 0 }); if (servido(j || e.i)) this.suma(p); break; }
      case 'sucios': toma('sucio:' + this.sucios); this.sucios = 0; break;
      case 'remojar': this.fregar += +p.carga.split(':')[1] || 1; p.carga = null; pon('remoja'); break;
      case 'entregar': this.entrega(p); break;
      case 'botar': p.carga = esPlato(p.carga) ? 'plato' : null; pon('bota'); break;
      case 'extintor': this.ext = 0; toma('extintor'); break;
      case 'colgar': this.ext = 1; p.carga = null; pon('deja'); break;
      case 'espantar': this.espanta(p, o.id); break;
      case 'dejar': this.dejar(p); break;
    }
  }
  entrega(p) {
    const r = servido(p.carga), o = this.pedidos.filter(o => o.r === r).sort((a, b) => a.t - b.t)[0]; if (!o) return;
    this.pedidos = this.pedidos.filter(x => x !== o); p.carga = null; p.e.platos++; this.servidos++; this.casco = Math.min(100, this.casco + 4); this.vuelven.push(this.N.lava ? 5200 : 2600);
    const propina = Math.round(o.t / o.T * 3); this.puntos += 1 + propina; this.suma(p); this.ev('sale', { id: p.id, r, o: o.id, propina, n: this.servidos });
    if (!this.pedidos.length) this.espera = Math.min(this.espera, 1100);
  }
  suelta(p) { if (p.hace) { if (p.hace.q === 'enlazar') { const l = this.luces.find(l => l.q === p.id); if (l) l.q = 0; } p.hace = null; } }
  dejar(p) {
    if (!p.carga) return; const c = p.carga; p.carga = null;
    if (c === 'plato') { this.limpios++; } else if (c.startsWith('sucio')) this.sucios += +c.split(':')[1] || 1; else this.suelo.push({ id: this.sig++, c, x: Math.round(p.x), y: Math.round(p.y), q: 0 });
    this.ev('deja', { id: p.id });
  }
  /** Boldo guarda en la boca o cambia lo que lleva. Miga embiste: el impulso lo da su navegador. */
  habilidad(id) {
    const p = this.jug.get(id); if (!p || !p.on || p.caido || this.fin) return;
    if (p.char === 'boldo') { if (!p.carga && !p.bolsa) return; [p.carga, p.bolsa] = [p.bolsa, p.carga]; this.suelta(p); this.ev('bolsillo', { id }); }
    if (p.char === 'miga' && this.t - (p.emb || -9999) > 2600) { p.emb = this.t; p.inv = Math.max(p.inv, 650); this.ev('embiste', { id }); }
  }
  gira() {}
  /** Órdenes para Lata: { q: 'falla' (atiende el puesto id) | 'ven' } */
  orden(o) { for (const p of this.jug.values()) if (p.bot) { p.bot.orden = o; p.bot.meta = null; p.bot.t = 0; this.suelta(p); this.ev('orden', { id: p.id, q: o.q }); } }

  /** El combo crece cuando se turnan: cada paso bueno tiene que venir de alguien distinto al anterior. */
  suma(p) {
    const C = this.combo, dura = Math.max(6800 * Math.min(1, 3 / this.activos.length), 12500 - 560 * C.n) * (this.hay_('pomelo') ? 1.4 : 1);
    if (C.n && C.de === p.id && this.activos.length > 1) { C.t = Math.max(C.t, dura * .6); return; }
    C.de = p.id; C.n++; C.max = Math.max(C.max, C.n); C.t = dura; if (C.n > 1) this.ev('combo', { n: C.n, id: p.id });
  }
  golpe(p, dir) {
    if (p.inv > 0 || p.caido || this.fase !== 'juego') return; this.suelta(p); p.vida--; p.sano = 0; p.inv = INVULNERABLE;
    if (p.vida <= 0) { this.dejar(p); p.caido = this.activos.length > 1 ? CAIDO : 6500; p.ayuda = 0; p.e.caidas++; this.ev('cae', { id: p.id }); } else this.ev('golpe', { id: p.id, dir });
  }
  levanta(p, q) { p.caido = 0; p.vida = Math.max(1, VIDA + (p.char === 'trigo' ? 1 : 0) - 1); p.inv = 2200; p.ayuda = 0; if (q) { q.e.levantar++; this.suma(q); } this.ev('sube', { id: p.id, por: q?.id || 0 }); }
  espanta(p, id) { const g = this.gaviotas.find(g => g.id === id && g.e < 2); if (!g) return; g.e = 3; g.t = 0; p.e.gaviotas++; this.suma(p); this.ev('atrapa', { id: p.id, st: g.st }); }
  punto() { for (let i = 0; i < 20; i++) { const x = SUELO.x0 + 40 + this.azar() * (SUELO.x1 - SUELO.x0 - 80), y = SUELO.y0 + 40 + this.azar() * (SUELO.y1 - SUELO.y0 - 80); if (!choca(x, y)) return [Math.round(x), Math.round(y)]; } return [600, 950]; }

  /* ---------- un paso de tiempo ---------- */
  tick(ms) {
    if (this.fin) return; this.t += ms; const s = ms / 1000, act = this.activos, pleno = p => VIDA + (p.char === 'trigo' ? 1 : 0);
    for (const p of act) if (p.bot) { const [jx, jy] = pensar(this, p, ms); if (!p.hace && !p.caido) { const x0 = p.x, y0 = p.y; paso(p, jx, jy, ms, { factor: p.bot.vel || .86, inclina: this.inclina * .4 }); p.e.camino += Math.hypot(p.x - x0, p.y - y0); } else if (p.mov) { p.mov = 0; p.vx = p.vy = 0; } }
    for (const p of act) { if (p.inv > 0) p.inv -= ms; if (p.caido) { p.caido -= ms; if (p.caido <= 0) this.levanta(p, null); } else if (p.vida < pleno(p)) { p.sano += ms; if (p.sano > 9000) { p.vida++; p.sano = 0; this.ev('sana', { id: p.id }); } } }
    this.trabajos(ms, act); if (this.fase === 'enlace') return this.enlace(ms, act);
    this.cuece(ms); this.arde(ms, s); this.comandas(ms); this.guion(ms, act); this.ruedan(ms, act); this.vuelan(ms, act); this.brilla(ms, act); this.ojea(ms, act);
    for (let i = this.vuelven.length - 1; i >= 0; i--) if ((this.vuelven[i] -= ms) <= 0) { this.vuelven.splice(i, 1); if (this.N.lava) { this.sucios++; this.ev('vuelve', {}); } else this.limpios++; }
    for (const o of this.suelo) { o.q += ms; if (this.inclina) { const x = lim(o.x + this.inclina * 120 * s, SUELO.x0, SUELO.x1); if (!choca(x, o.y)) o.x = x; } if (o.q > (o.c === 'extintor' ? 15000 : 26000)) { o.fuera = 1; if (o.c === 'extintor') this.ext = 1; if (esPlato(o.c)) this.limpios++; } }
    if (this.suelo.some(o => o.fuera)) this.suelo = this.suelo.filter(o => !o.fuera);
    if (this.combo.n && (this.combo.t -= ms) <= 0) { if (this.combo.n > 2) this.ev('comboFin', { n: this.combo.n }); this.combo.n = 0; }
    // una sola vez por misión: el pueblo perdona cuando la paciencia ya casi se acaba
    if (this.casco < 18 && !this.reserva && !this.N.libre) { this.reserva = 1; this.casco = 36; for (const o of this.pedidos) o.t = Math.min(o.T, o.t + 22000); this.espera = Math.max(this.espera, 0) + 6000; this.ev('reserva', {}); }
    if (this.casco <= 0) { this.casco = 0; return this.termina(false); }
    if (this.servidos >= this.meta) { if (this.N.enlace) this.abreEnlace(act); else this.termina(true); }
  }
  trabajos(ms, act) {
    for (const p of act) {
      const h = p.hace;
      if (!h) { // si el botón sigue apretado, la mano pasa sola a picar o a lavar
        if (p.apr && !p.caido && !p.bot && !p.carga && !p.mov) { const o = objetivo(this, p); if (o && (o.hacer === 'picar' || o.hacer === 'lavar')) p.hace = { q: o.hacer, id: o.id }; } continue; }
      const rapido = p.char === 'aji' ? 1.5 : 1, k = ms / DURA[h.q] * (p.bot ? .8 : 1);
      if (h.q === 'levantar') { const q = this.jug.get(h.id); if (!q?.caido || Math.hypot(q.x - p.x, q.y - p.y) > 130) { this.suelta(p); continue; } q.ayuda += k * (p.char === 'cielo' ? 2 : 1); if (q.ayuda >= 1) { this.levanta(q, p); this.suelta(p); } continue; }
      if (h.q === 'enlazar') { if (this.fase !== 'enlace') this.suelta(p); continue; }
      if (h.q === 'apagar') { const f = this.fuegos.find(f => f.id === h.id); if (!f || p.carga !== 'extintor' || Math.hypot(PUESTOS[f.st].x - p.x, PUESTOS[f.st].y - p.y) > 220) { const o = p.carga === 'extintor' ? objetivo(this, p) : null; if (o?.hacer === 'apagar') h.id = o.id; else this.suelta(p); continue; } f.p += k * rapido; if (f.p >= 1) { this.fuegos = this.fuegos.filter(x => x !== f); p.e.fuegos++; this.suma(p); this.ev('listo', { tipo: 'fuego', st: f.st, id: p.id }); } continue; }
      const q = PUESTOS[h.id], e = this.e[h.id]; if (Math.hypot(q.x - p.x, q.y - p.y) > ALCANCE + 26 || this.fuegos.some(f => f.st === h.id)) { this.suelta(p); continue; }
      if (h.q === 'picar') { if (!crudo(e.i)) { this.suelta(p); continue; } e.p += k * rapido; if (e.p >= 1) { e.i += '+'; e.p = 0; p.e.picar++; this.suma(p); this.ev('listo', { tipo: 'picar', st: h.id, id: p.id }); for (const o of act) if (o.hace?.q === 'picar' && o.hace.id === h.id) this.suelta(o); p.apr = 0; } }
      if (h.q === 'lavar') { if (this.fregar <= 0) { this.suelta(p); continue; } e.p += k * rapido; if (e.p >= 1) { e.p = 0; this.fregar--; this.limpios++; p.e.lavados++; this.suma(p); this.ev('listo', { tipo: 'lavar', st: h.id, id: p.id }); } }
    }
  }
  cuece(ms) {
    for (const q of [...DE.olla, ...DE.horno]) {
      const e = this.e[q.id]; if (e.c.length < 2 || this.fuegos.some(f => f.st === q.id)) continue;
      if (!e.l) { e.p += ms / COCCION; if (e.p >= 1) { e.p = 1; e.l = 1; e.t = 0; this.ev('lista', { st: q.id, r: recetaDe(q.tipo, e.c) }); } continue; }
      const antes = e.t, tope = AGUANTA * (this.suave ? 1.8 : this.manos < 2.6 ? 1.4 : 1); e.t += ms / tope; if (antes < .55 && e.t >= .55) this.ev('humea', { st: q.id });
      if (e.t >= 1) { e.c = []; e.l = 0; e.p = 0; e.t = 0; this.casco -= 5 * this.N.dano; this.prende(q.id); }
    }
  }
  prende(st) { if (this.fuegos.some(f => f.st === st)) return; this.fuegos.push({ id: this.sig++, st, p: 0, t: 0 }); const e = this.e[st]; if (e.i && !esPlato(e.i)) e.i = null; this.ev('falla', { tipo: 'fuego', st }); }
  arde(ms, s) {
    for (const f of [...this.fuegos]) { f.t += ms; if (f.t > (f.crece || 11000) && this.fuegos.length < 1 + this.manos * .6) { f.crece = f.t + 12000; const o = PUESTOS[f.st], l = PUESTOS.filter(q => (cuece(q.tipo) || guarda(q.tipo)) && q.id !== f.st && Math.hypot(q.x - o.x, q.y - o.y) < 170 && !this.fuegos.some(x => x.st === q.id)); if (l.length) this.prende(this.uno(l).id); } }
    if (this.fuegos.length) this.casco -= this.fuegos.filter(f => f.t > 3500).length * .75 * this.N.dano * (this.suave ? .6 : 1) * s;
  }

  /* ---------- pedidos ---------- */
  sortea() { const P = Object.entries(this.N.carta).filter(([r]) => this.pedidos.filter(o => o.r === r).length < 2 || Object.keys(this.N.carta).length < 2), tot = P.reduce((s, [, w]) => s + w, 0); let a = this.azar() * tot; for (const [r, w] of P) if ((a -= w) <= 0) return r; return P[0]?.[0] || Object.keys(this.N.carta)[0]; }
  comandas(ms) {
    const suave = this.suave ? 1.55 : 1, tope = Math.min(5, 3 + Math.floor(this.manos * .4)), faltan = this.meta - this.servidos - this.pedidos.length;
    for (const o of [...this.pedidos]) { const a = o.t; o.t -= ms; if (a > 16000 && o.t <= 16000) this.ev('apura', { o: o.id }); if (o.t <= 0) { this.pedidos = this.pedidos.filter(x => x !== o); this.casco -= (this.N.libre ? 17 + this.grado : 15) * this.N.dano * (this.suave ? .6 : 1); this.combo.n = 0; this.ev('vence', { o: o.id, r: o.r }); } }
    if (faltan <= 0) { this.prox = null; return; }
    this.espera -= ms; if (!this.prox) this.prox = this.sortea();
    if (!this.pedidos.length) this.espera = Math.min(this.espera, 1400);
    if (this.espera <= 0 && this.pedidos.length < tope) {
      const T = this.N.paciencia * 1000 * suave * (this.manos < 2.6 ? 1.22 : 1) * (this.N.libre ? Math.pow(.96, this.grado) : 1); this.pedidos.push({ id: this.sig++, r: this.prox, t: T, T }); this.ev('pedido', { r: this.prox }); this.prox = null;
      this.espera = this.N.cada * 1000 / this.carga * (this.N.libre ? Math.pow(.945, this.grado) : 1.1 - .25 * this.av) * (.8 + this.azar() * .4) * (this.suave ? 1.3 : 1);
    } else if (this.espera < 0) this.espera = 0;
  }
  guion(ms, act) {
    const N = this.N, a = this.av, una = (l, k, f) => l?.forEach((o, i) => { if (a >= o.a && !this.hechas.has(k + i)) { this.hechas.add(k + i); f(o); } });
    una(N.sacudidas, 's', o => this.empieza('sacudida', o.s, o.n)); una(N.gaviotas, 'g', o => this.empieza('gaviotas', Math.max(1, Math.round(o.n * (.7 + .09 * this.manos) * (this.suave ? .7 : 1)))));
    if (N.libre && (this.olaLibre -= ms) <= 0) { this.grado++; this.olaLibre = Math.max(20000, 34000 - this.grado * 1000); const g = this.grado, q = this.uno(g < 2 ? ['sacudida'] : ['sacudida', 'gaviotas']); this.empieza(q, q === 'sacudida' ? 7 : Math.min(6, 1 + Math.ceil(g * .5)), Math.min(6, 1 + Math.ceil(g * .6))); this.ev('grado', { n: g }); }
    if (this.sacude > 0) { this.sacude -= ms; const T = this.sacudeDe, u = 1 - this.sacude / T; this.inclina = this.sacude <= 0 ? 0 : Math.sin(u * Math.PI) * Math.sin(u * T / 1000 * 1.5 + this.sacudeF); }
  }
  empieza(q, n, z = 0) {
    this.ev('alerta', { q, n });
    if (q === 'sacudida') { this.sacudeDe = this.sacude = n * 1000; this.sacudeF = this.azar() < .5 ? 0 : Math.PI; this.echan = { n: this.suave ? Math.ceil(z / 2) : z, t: 1700 }; }
    if (q === 'gaviotas') this.vienen = { n: (this.vienen?.n || 0) + n, t: 700 };
  }
  ruedan(ms, act) {
    const s = ms / 1000, E = this.echan;
    if (E && (E.t -= ms) <= 0) { E.t = 1300 + this.azar() * 900; E.n--; const dir = this.azar() < .5 ? 1 : -1, c = Math.floor(this.azar() * CARRILES.length); this.rodantes.push({ id: this.sig++, c, x: dir > 0 ? SUELO.x0 - 120 : SUELO.x1 + 120, dir }); this.ev('rueda', { c, dir }); if (E.n <= 0) this.echan = null; }
    for (const z of this.rodantes) {
      z.x += z.dir * (this.suave ? 215 : 275) * s;
      for (const p of act) if (!p.caido && Math.abs(p.x - z.x) < 48 && Math.abs(p.y - CARRILES[z.c]) < 46) { if (p.char === 'miga' && p.emb && this.t - p.emb < 480) { z.fuera = 1; p.e.gaviotas += 0; this.suma(p); this.ev('revienta', { x: Math.round(z.x), c: z.c, id: p.id }); } else this.golpe(p, z.dir); }
    }
    if (this.rodantes.length) this.rodantes = this.rodantes.filter(z => !z.fuera && z.x > SUELO.x0 - 160 && z.x < SUELO.x1 + 160);
  }
  vuelan(ms, act) {
    const M = this.vienen, comida = c => c && c !== 'plato';
    if (M && (M.t -= ms) <= 0) { M.t = 1900 + this.azar() * 2200; M.n--; const l = PUESTOS.filter(q => guarda(q.tipo) && !this.gaviotas.some(g => g.st === q.id && g.e < 2) && !this.fuegos.some(f => f.st === q.id)), con = l.filter(q => comida(this.e[q.id].i)); if (l.length) { const q = this.uno(con.length && this.azar() < .85 ? con : l); this.gaviotas.push({ id: this.sig++, st: q.id, e: 0, t: 0, b: 0 }); this.ev('polizon', { st: q.id }); } if (M.n <= 0) this.vienen = null; }
    for (const g of this.gaviotas) {
      g.t += ms; const e = this.e[g.st];
      if (g.e < 2) for (const p of act) if (p.char === 'miga' && p.emb && this.t - p.emb < 420 && Math.hypot(p.x - PUESTOS[g.st].x, p.y - PUESTOS[g.st].y) < 110) { this.espanta(p, g.id); break; }
      if (g.e === 0 && g.t > 1500) { g.e = 1; g.t = 0; }
      else if (g.e === 1 && g.t > (this.suave ? 8500 : 5800)) {
        if (comida(e.i)) { this.ev('roba', { st: g.st }); g.b = 1; e.i = esPlato(e.i) ? 'plato' : null; e.p = 0; g.e = 2; g.t = 0; }
        else if (!g.salto) { const l = PUESTOS.filter(q => guarda(q.tipo) && q.id !== g.st && comida(this.e[q.id].i) && !this.gaviotas.some(o => o !== g && o.st === q.id && o.e < 2)); g.salto = 1; if (l.length) { g.st = this.uno(l).id; g.e = 0; g.t = 0; } else g.t = 2500; }
        else { g.e = 2; g.t = 0; }
      }
    }
    if (this.gaviotas.length) this.gaviotas = this.gaviotas.filter(g => !(g.e > 1 && g.t > 1300));
  }
  brilla(ms, act) {
    const N = this.N; if (!N.tesoro || this.hallado) return;
    if (!this.tesoro) { if (this.av >= this.tesoroEn && !this.hechas.has('t')) { this.hechas.add('t'); const [x, y] = this.punto(); this.tesoro = { n: N.tesoro, x, y, t: this.hay_('ola') ? 28000 : 17000 }; this.ev('brillo', { x, y }); } return; }
    if ((this.tesoro.t -= ms) <= 0) { this.tesoro = null; return; }
    const q = this.tesoro, p = act.find(p => !p.bot && !p.caido && Math.hypot(p.x - q.x, p.y - q.y) < 56); if (p) { this.hallado = q.n; this.ev('tesoro', { id: p.id, n: q.n, x: q.x, y: q.y }); this.tesoro = null; }
  }
  /** Buen ojo: propinas que solo ve Ola. Cada una sube un poco la paciencia del pueblo. */
  ojea(ms, act) {
    if (!this.hay_('ola')) { this.halla = null; return; }
    if (!this.halla) { if ((this.hallaEn -= ms) <= 0) { const [x, y] = this.punto(); this.halla = { x, y, t: 18000 }; } return; }
    const h = this.halla; if ((h.t -= ms) <= 0) { this.halla = null; this.hallaEn = 9000; return; }
    const p = act.find(p => p.char === 'ola' && !p.caido && Math.hypot(p.x - h.x, p.y - h.y) < 56); if (p) { this.casco = Math.min(100, this.casco + 7); this.halla = null; this.hallaEn = 17000; this.ev('hallazgo', { id: p.id, x: h.x, y: h.y }); }
  }

  /* ---------- final: todos revuelven la gran olla ---------- */
  abreEnlace(act) {
    this.fase = 'enlace'; this.fuegos = []; this.gaviotas = []; this.rodantes = []; this.pedidos = []; this.prox = null; this.suelo = []; this.echan = null; this.vienen = null; this.sacude = 0; this.inclina = 0;
    for (const e of this.e) { e.i = null; e.c = []; e.p = 0; e.l = 0; e.t = 0; }
    for (const p of act) { p.hace = null; p.carga = null; p.bolsa = null; if (p.caido) this.levanta(p, null); }
    this.luces = LUCES.slice(0, Math.max(1, Math.min(8, act.length))).map(l => ({ id: this.sig++, ...l, q: 0 })); this.ev('enlace', {});
  }
  enlace(ms, act) {
    if (this.luces.length > Math.max(1, act.length)) this.luces = this.luces.filter(l => l.q).concat(this.luces.filter(l => !l.q)).slice(0, Math.max(1, act.length));
    const todos = this.luces.every(l => l.q); this.enlaceP = lim(this.enlaceP + (todos ? ms / DURA.enlazar : -ms / 6000), 0, 1); if (todos && !this.unidos) this.ev('unidos', {}); this.unidos = todos;
    if (this.enlaceP >= 1) { this.ev('fragmento', {}); this.termina(true); }
  }
  termina(gano) {
    const seg = Math.round(this.t / 1000), casco = Math.max(0, Math.round(this.casco)), libre = !!this.N.libre;
    this.fin = { gano: libre ? true : gano, nivel: this.nivel, libre, seg, casco, km: this.servidos, estrellas: libre || !gano ? 0 : 1 + (casco >= 60 ? 1 : 0) + (seg <= this.N.tope ? 1 : 0), tope: libre ? 0 : this.N.tope, combo: this.combo.max, tesoro: this.hallado, suave: this.suave,
      gente: [...this.jug.values()].filter(p => !p.bot).map(p => ({ id: p.id, char: p.char, nick: p.nick, on: p.on, e: { ...p.e, camino: Math.round(p.e.camino) } })) };
    this.fase = 'fin'; this.ev('fin', { gano: this.fin.gano });
  }

  /* ---------- lo que viaja por la red ---------- */
  foto() {
    const r = Math.round;
    return {
      t: this.t, a: this.N.libre ? this.servidos : r(this.av * 1000), n: this.servidos, m: this.N.libre ? 0 : this.meta, c: r(this.casco * 10) / 10, k: [this.combo.n, r(this.combo.t / 100)], f: this.fase === 'enlace' ? 1 : this.fase === 'fin' ? 2 : 0, i: r(this.inclina * 100), g: this.grado, h: this.hallado || 0, e: r(this.enlaceP * 100), y: this.hay,
      j: this.activos.map(p => [p.id, r(p.x), r(p.y), p.dir, p.mov, p.carga || 0, p.hace ? HACER.indexOf(p.hace.q) + 1 : 0, p.hace ? p.hace.id : 0, p.vida, p.caido > 0 ? Math.ceil(p.caido / 100) : 0, p.bolsa || 0, p.inv > 0 ? 1 : 0, r(p.ayuda * 100)]),
      s: this.e.flatMap((e, i) => e.i || e.c.length || e.p ? [[i, e.i || 0, e.c.join(), r(e.p * 100), e.l, r(e.t * 100)]] : []),
      o: this.pedidos.map(o => [o.id, o.r, r(o.t / 100), r(o.T / 100)]), u: this.suelo.map(o => [o.id, o.c, r(o.x), r(o.y)]), w: this.fuegos.map(f => [f.id, f.st, r(f.p * 100)]), v: this.gaviotas.map(g => [g.id, g.st, g.e, r(g.t / 10), g.b]), z: this.rodantes.map(z => [z.id, z.c, r(z.x), z.dir]),
      l: [this.limpios, this.sucios, this.fregar, this.ext], q: this.luces.map(l => [l.id, l.x, l.y, l.q]), b: this.tesoro ? [this.tesoro.n, this.tesoro.x, this.tesoro.y, r(this.tesoro.t / 100)] : 0, x: this.halla ? [this.halla.x, this.halla.y, r(this.halla.t / 100)] : 0,
      p: this.prox && this.espera < 6000 && this.hay_('nube') ? [this.prox, r(Math.max(0, this.espera) / 100)] : 0,
    };
  }
}
export { cajaDe, INGREDIENTES };

/** Un título simpático para cada uno, según lo que más hizo. */
export const TITULOS = { picar: ['Cuchillo veloz', n => `${n} ingredientes picados`, .8], platos: ['Voz de la ventana', n => `${n} platos entregados`, 1.7], lavados: ['Espuma de oro', n => `${n} platos lavados`, 1.3], ollas: ['Mano de abuela', n => `echó ${n} a la olla`, .9], gaviotas: ['Espantapájaros', n => `${n} gaviotas fuera`, 1.6], fuegos: ['Apaga todo', n => `${n} incendios apagados`, 2], levantar: ['Buen corazón', n => `levantó a ${n}`, 2.4] };
