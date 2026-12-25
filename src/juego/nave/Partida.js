// Une todo durante la partida: lo que llega por la red, tus controles, el dibujo y el tablero de arriba.
import { Escena } from './Escena.js';
import { Guia } from './Guia.js';
import { Nave, HACER } from '../../../shared/nave/simulacion.js';
import { paso } from '../../../shared/nave/movimiento.js';
import { NIVELES } from '../../../shared/nave/niveles.js';
import { CUBIERTAS } from '../../../shared/nave/mapa.js';
import { gestosDe, LATA_DICE } from '../../../shared/gestos.js';

const objetivo = Nave.prototype.objetivo;
export const vibra = p => { try { navigator.vibrate?.(p); } catch {} };
export class Partida {
  static Escena = Escena;
  static Guia = Guia;
  static mundo = 'nave';
  /** canal: { enviar }, avisa: { hud, cartel, tip, fin, listo }, son: sonidos */
  constructor({ lienzo, canal, avisa, son, primera }) { Object.assign(this, { canal, avisa, son, primera }); this.E = new this.constructor.Escena(lienzo); this.gestos = gestosDe(this.constructor.mundo); this.yo = null; this.meta = null; this.hace = null; this.env = { t: 0, k: '' }; this.hudEn = 0; this.angulo = 0; this.viva = true; this.enfria = 0; this.cola = []; }
  async empezar(m) {
    this.inicio = m; this.id = m.yo; this.local = !!this.canal.local; this.char = m.gente.find(g => g.id === m.yo)?.char; this.desde = performance.now() + m.en; await this.E.cargar(m); if (!this.viva) return; if (this.canal.lista) { this.desde = performance.now() + 3400; this.canal.lista(3400); }
    this.guia = new this.constructor.Guia(this, m.nivel, this.primera); this.toma(m.foto); this.avisa.listo?.(Math.max(0, this.desde - performance.now())); this.ult = performance.now(); this.raf = requestAnimationFrame(t => this.cuadro(t)); for (const c of this.cola.splice(0)) this.recibir(c);
  }
  recibir(m) {
    const foto = typeof m.t === 'number'; if (!this.guia) { if (!foto) this.cola.push(m); return; }
    if (Array.isArray(m)) { if (m[0] === 'c' && this.yo) Object.assign(this.yo, { x: m[1], y: m[2], d: m[3], esc: m[4], vx: 0 }); if (m[0] === 'p') this.ping = performance.now() - m[1]; return; }
    if (foto) { this.toma(m); if (m.ev) for (const v of m.ev) this.evento(v); }
    if (m.t === 'gesto') { this.E.gesto(m.id, this.gestos[m.g].t, performance.now()); const quien = this.inicio.gente.find(g => g.id === m.id)?.char; if (!(quien && this.son?.voz?.(quien, this.gestos[m.g].t, { canal: 'g' + m.id, bajo: m.id !== this.id }))) this.son?.('gesto', { n: m.g }); }
    if (m.t === 'fin') { this.fin = m; setTimeout(() => this.viva && this.avisa.fin(m), m.r.gano ? 2900 : 2500); }
  }
  toma(f) {
    this.E.recibir(f, performance.now()); const p = this.E.vista.activos.find(p => p.id === this.id); if (!p) return; this.srv = p;
    if (!this.yo) this.yo = { x: p.x, y: p.y, d: p.d, esc: p.esc, vx: 0, dir: p.dir, mov: 0, imp: 0 };
    // el servidor manda en caídas, puestos y cuando la diferencia es grande por mucho rato
    if (p.puesto) { this.yo.x = p.x; this.yo.vx = 0; } const lejos = Math.abs(p.x - this.yo.x) > 300 || Math.abs(p.y - this.yo.y) > 380; this.lejos = lejos ? (this.lejos || performance.now()) : 0; if (lejos && performance.now() - this.lejos > 1200) Object.assign(this.yo, { x: p.x, y: p.y, d: p.d, esc: p.esc, vx: 0 });
    if (p.caido && !this.caido) { this.hace = null; this.yo.imp = 0; this.yo.vx = 0; if (this.yo.esc >= 0) { this.yo.esc = -1; this.yo.d = p.d; } this.yo.y = CUBIERTAS[this.yo.d].y; } this.caido = p.caido;
  }
  evento(v) {
    const yo = v.id === this.id, S = this.son, a = performance.now(); this.E.evento(v, a); this.guia.evento(v, yo);
    const C = { lluvia: ['¡Lluvia de piedras!', 'Alguien al escudo'], polizones: ['¡Polizones a bordo!', 'Échalos antes de que muerdan'], sacudida: ['¡La nave se ladea!', 'Afírmate'] };
    switch (v.e) {
      case 'alerta': this.avisa.cartel(...C[v.q], v.q); S?.('alerta'); break;
      case 'falla': S?.(v.tipo === 'fuego' ? 'fuego' : v.tipo === 'cable' ? 'corte' : v.tipo === 'grieta' ? 'grieta' : 'fuga'); if (v.tipo === 'cable') this.avisa.cartel('¡Apagón!', 'Dos a los cables, uno en cada punta', 'cable'); break;
      case 'listo': S?.(yo ? 'arreglo' : 'arregloOtro', { tipo: v.tipo }); if (yo) vibra(25); break;
      case 'golpe': if (yo) { this.yo.imp = v.dir * 720; this.hace = null; vibra([40, 30, 40]); } S?.('golpe'); break;
      case 'impacto': S?.('impacto'); vibra(70); break; case 'rebote': S?.('rebote'); if (yo) vibra(20); break;
      case 'cae': S?.('cae'); if (yo) { vibra([80, 50, 120]); this.avisa.cartel('¡Te caíste!', this.E.vista.activos.length > 1 ? 'Alguien puede levantarte' : 'Respira un segundo', 'cae'); } break;
      case 'combo': S?.('combo', { n: v.n }); break; case 'unidos': case 'une': S?.('hilo'); vibra(30); break;
      case 'reserva': this.avisa.cartel('¡Café de emergencia!', 'El casco aguanta un poco más', 'reserva'); S?.('reserva'); break;
      case 'enlace': this.avisa.cartel('¡Todos a su luz!', 'Mantengan apretado hasta el final', 'enlace'); S?.('enlace'); break;
      case 'tesoro': this.avisa.cartel('¡Un tesoro!', 'Va directo a la red de Ola', 'tesoro'); S?.('tesoro'); vibra([20, 30, 20, 30, 60]); break;
      case 'grado': this.avisa.cartel(`Tramo ${v.n + 1}`, 'La cosa se pone más brava', 'grado'); S?.('grado'); break;
      case 'fragmento': S?.('fragmento'); break; case 'fin': S?.(v.gano ? 'gana' : 'pierde'); this.hace = null; break;
      default: S?.(v.e, { yo });
    }
  }
  /* ---------- tus botones ---------- */
  accion(on) {
    if (this.fin || !this.yo || performance.now() < this.desde) return; this.canal.enviar(['a', on ? 1 : 0]); if (!on) { this.hace = null; return; }
    this.manda(true); const o = this.meta; if (!o) { this.son?.('nada'); return; } if (HACER.includes(o.hacer)) { this.hace = { q: o.hacer, id: o.id, t: performance.now() }; this.yo.vx = 0; if (o.hacer !== 'conectar' && o.hacer !== 'enlazar') this.yo.dir = o.x < this.yo.x ? -1 : 1; } if (o.hacer === 'escudo') this.angulo = this.E.vista.escudo.f;
  }
  habilidad() {
    const a = performance.now(); if (this.fin || !this.yo || this.caido || a < this.desde || this.srv?.puesto) return;
    if (this.char === 'miga') { if (a < this.enfria || this.yo.esc >= 0) return; this.enfria = a + 2650; this.yo.imp = this.yo.dir * 1050; this.hace = null; this.canal.enviar(['h']); this.son?.('embiste'); vibra(18); }
    if (this.char === 'boldo' && a > this.enfria) { this.enfria = a + 260; this.canal.enviar(['h']); }
  }
  gesto(n) { if (this.gestos[n]) { if (this.local) this.recibir({ t: 'gesto', id: this.id, g: n }); else this.canal.enviar({ t: 'gesto', g: n }); } }
  /** Toque sobre algo pendiente: orden para Lata. */
  toque(px, py) {
    if (!this.E.vista?.activos.some(p => p.id === 100)) return false; const r = this.E.cv.getBoundingClientRect(), [x, y] = this.E.aMundo(px - r.left, py - r.top); let m = null, d = 130;
    for (const b of this.E.lista || []) { const q = Math.hypot(b.x - x, b.y - 30 - y); if (q < d) { d = q; m = b; } }
    if (m) this.lata(m.o.tipo === 'caldera' ? 'caldera' : m.o.tipo === 'escudo' ? 'escudo' : 'falla', m.id); else if (Math.hypot(700 - x, 1340 - y) < 150) this.lata('caldera'); else if (Math.hypot(700 - x, 430 - y) < 120) this.lata('escudo'); else return false; return true;
  }
  lata(q = 'ven', id = 0) { this.canal.enviar(['o', q, id]); if (!this.son?.voz?.('lata', LATA_DICE[q], { canal: 'g100' })) this.son?.('lata'); this.E.gesto(100, LATA_DICE[q], performance.now()); this.guia.evento({ e: 'orden' }, true); }

  manda(ya) { const y = this.yo, a = performance.now(), k = [Math.round(y.x), Math.round(y.y), y.d, y.esc, y.dir, y.mov].join(); if (k === this.env.k || (!ya && a - this.env.t < 66)) return; this.env = { t: a, k }; this.canal.enviar(['m', Math.round(y.x), Math.round(y.y), y.d, y.esc, y.dir, y.mov]); }
  pausa(on) { this.quieta = on; this.canal.pausa?.(on); }
  cuadro(a) {
    if (!this.viva) return; this.raf = requestAnimationFrame(t => this.cuadro(t)); const ms = Math.min(60, Math.max(1, a - this.ult)); this.ult = a; if (this.quieta && this.local) return;
    const V = this.E.vista, y = this.yo, ctrl = this.control?.leer() || [0, 0], juega = a >= this.desde && !this.fin;
    if (y && juega) {
      if (this.hace && a - this.hace.t > 420 && !this.srv?.hace) this.hace = null;
      this.camina(a, ms, ctrl, V, y); this.manda();
      const p = this.espejo(y), l = [p, ...V.activos.filter(q => q.id !== this.id)]; this.meta = this.busca({ ...V, activos: l }, p);
      this.guia.mira(V, p, this.meta, a);
    } else this.meta = null;
    this.E.guia = this.guia.flecha; this.E.dibujar(a, ms, y && { ...y, hace: this.hace }, { retraso: this.local ? 70 : 140, meta: this.meta, angulo: this.srv?.puesto ? this.angulo : null });
    if (a > this.hudEn) { this.hudEn = a + 90; this.tablero(V, a); }
    if (!this.local && a > (this.pingEn || 0)) { this.pingEn = a + 4000; this.canal.enviar(['p', Math.round(a)]); }
  }
  espejo(y) { return { ...this.srv, x: y.x, y: y.y, d: y.d, esc: y.esc, id: this.id, on: true, caido: this.caido, hace: null }; }
  busca(S, p) { return objetivo.call(S, p); }
  camina(a, ms, ctrl, V, y) {
    const op = this.srv?.puesto === 'escudo';
    if (op) { if (Math.hypot(...ctrl) > .3) { const m = Math.atan2(ctrl[0], -ctrl[1]) * 180 / Math.PI, d = ((m - this.angulo + 540) % 360) - 180; this.angulo += Math.max(-330 * ms / 1000, Math.min(330 * ms / 1000, d)); if (a - (this.giroEn || 0) > 60) { this.giroEn = a; this.canal.enviar(['g', Math.round(this.angulo)]); } } y.mov = 0; }
    else if (!this.caido && !this.hace) { const vap = V.fallas.some(f => f.tipo === 'fuga' && f.d === y.d && y.esc < 0 && Math.abs(f.x - y.x) < 46); paso(y, ctrl[0], ctrl[1], ms, { factor: (this.srv?.carga === 'saco' ? .88 : 1) * (vap && !y.imp ? .62 : 1), inclina: V.inclina }); if (y.mov === 1 && a - (this.pasoEn || 0) > 235) { this.pasoEn = a; this.son?.('paso'); } if (y.mov === 2 && a - (this.pasoEn || 0) > 190) { this.pasoEn = a; this.son?.('trepa'); } }
    else if (y.mov) { y.mov = 0; y.vx = 0; }
  }
  tablero(V, a) {
    const N = NIVELES[this.inicio.nivel]; this.son?.ambiente?.({ fuego: V.fallas.some(f => f.tipo === 'fuego'), peligro: V.casco < 32 && !this.fin, apuro: V.fallas.length + V.rocas.length / 2 + V.pelusas.length / 3, fin: !!this.fin });
    this.avisa.hud({ avance: V.avance, libre: !!N.libre, seg: Math.floor(V.t / 1000), casco: V.casco, presion: V.presion, combo: V.combo, comboT: V.comboT, enlace: V.fase === 'enlace', enlaceP: V.enlaceP, meta: this.meta, hace: this.hace?.q, puesto: this.srv?.puesto, caido: this.caido, ayuda: this.srv?.ayuda, bolsa: this.srv?.bolsa, carga: this.srv?.carga, enfria: Math.max(0, this.enfria - a), gente: V.activos, ping: this.ping });
  }
  cerrar() { this.viva = false; cancelAnimationFrame(this.raf); this.control?.soltar(); this.canal.cerrar?.(); }
}
