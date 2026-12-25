// La partida de la cocina: lo mismo que en la nave, con sus propios pasos, avisos y tablero.
import { Partida, vibra } from '../nave/Partida.js';
import { EscenaCocina } from './Escena.js';
import { GuiaCocina } from './Guia.js';
import { objetivo } from '../../../shared/cocina/simulacion.js';
import { paso } from '../../../shared/cocina/movimiento.js';
import { NIVELES } from '../../../shared/cocina/niveles.js';
import { PUESTOS } from '../../../shared/cocina/mapa.js';

export class PartidaCocina extends Partida {
  static Escena = EscenaCocina;
  static Guia = GuiaCocina;
  static mundo = 'cocina';
  recibir(m) {
    if (Array.isArray(m) && m[0] === 'c') { if (this.yo) Object.assign(this.yo, { x: m[1], y: m[2], vx: 0, vy: 0, ix: 0, iy: 0 }); return; }
    super.recibir(m);
  }
  toma(f) {
    this.E.recibir(f, performance.now()); const p = this.E.vista.activos.find(p => p.id === this.id); if (!p) return; this.srv = p;
    if (!this.yo) this.yo = { x: p.x, y: p.y, vx: 0, vy: 0, ix: 0, iy: 0, dir: p.dir, mov: 0 };
    const y = this.yo, lejos = Math.hypot(p.x - y.x, p.y - y.y) > 300; this.lejos = lejos ? this.lejos || performance.now() : 0; if (lejos && performance.now() - this.lejos > 1200) Object.assign(y, { x: p.x, y: p.y, vx: 0, vy: 0 });
    if (p.caido && !this.caido) { this.hace = null; Object.assign(y, { vx: 0, vy: 0, ix: 0, iy: 0, mov: 0 }); } this.caido = p.caido;
  }
  evento(v) {
    const yo = v.id === this.id, S = this.son; this.E.evento(v, performance.now()); this.guia.evento(v, yo);
    const C = { sacudida: ['¡Bajada!', 'Cuidado con los zapallos'], gaviotas: ['¡Gaviotas!', 'Que no se lleven la comida'] };
    switch (v.e) {
      case 'alerta': this.avisa.cartel(...C[v.q], v.q === 'gaviotas' ? 'polizones' : v.q); S?.(v.q === 'gaviotas' ? 'gaviota' : 'bajada'); break;
      case 'falla': S?.('fuego'); this.avisa.cartel('¡Fuego!', 'El extintor está junto al horno', 'fuego'); break;
      case 'listo': S?.(v.tipo === 'fuego' ? 'arreglo' : v.tipo === 'lavar' ? 'limpio' : 'picado', { yo, tipo: v.tipo }); if (yo) vibra(20); break;
      case 'golpe': if (yo) { this.yo.ix = v.dir * 640; this.hace = null; vibra([40, 30, 40]); } S?.('golpe'); break;
      case 'cae': S?.('cae'); if (yo) { vibra([80, 50, 120]); this.avisa.cartel('¡Al suelo!', this.E.vista.activos.length > 1 ? 'Alguien puede levantarte' : 'Respira un segundo', 'cae'); } break;
      case 'sale': S?.('sale', { yo, propina: v.propina }); if (yo) vibra([15, 25, 15]); break;
      case 'vence': S?.('vence'); this.avisa.cartel('Se cansaron de esperar', 'Mira primero el pedido más viejo', 'cae'); break;
      case 'combo': S?.('combo', { n: v.n }); break; case 'unidos': S?.('hilo'); vibra(30); break;
      case 'reserva': this.avisa.cartel('¡El pueblo te aplaude!', 'Un poco más de paciencia', 'reserva'); S?.('reserva'); break;
      case 'enlace': this.avisa.cartel('¡Todos a la olla!', 'Párate en una luz y revuelve', 'enlace'); S?.('enlace'); break;
      case 'tesoro': this.avisa.cartel('¡Un tesoro!', 'Va directo al cajón de Pomelo', 'tesoro'); S?.('tesoro'); vibra([20, 30, 20, 30, 60]); break;
      case 'grado': this.avisa.cartel(`Turno ${v.n + 1}`, 'Llega más gente con hambre', 'grado'); S?.('grado'); break;
      case 'fragmento': S?.('fragmento'); break; case 'fin': S?.(v.gano ? 'gana' : 'pierde'); this.hace = null; break;
      default: S?.(v.e, { yo });
    }
  }
  habilidad() {
    const a = performance.now(), y = this.yo; if (this.fin || !y || this.caido || a < this.desde) return;
    if (this.char === 'miga') { if (a < this.enfria) return; this.enfria = a + 2650; const [cx, cy] = this.control?.leer() || [0, 0], m = Math.hypot(cx, cy), [dx, dy] = m > .2 ? [cx / m, cy / m] : [y.dir, 0]; y.ix = dx * 1150; y.iy = dy * 1050; this.hace = null; this.canal.enviar(['h']); this.son?.('embiste'); vibra(18); }
    if (this.char === 'boldo' && a > this.enfria) { this.enfria = a + 260; this.canal.enviar(['h']); }
  }
  /** Toque sobre un puesto con algo pendiente: orden para Lata. */
  toque(px, py) {
    if (!this.E.vista?.activos.some(p => p.id === 100)) return false; const r = this.E.cv.getBoundingClientRect(), [x, y] = this.E.aMundo(px - r.left, py - r.top); let m = null, d = 120;
    for (const b of this.E.lista || []) { if (b.o.tipo === 'caido') continue; const q = Math.hypot(b.x - x, b.y - 30 - y); if (q < d) { d = q; m = b.id; } } if (m === null) for (const q of PUESTOS) { const k = Math.hypot(q.x - x, q.y - y); if (k < Math.min(d, 74)) { d = k; m = q.id; } }
    if (m === null) return false; this.lata('falla', m); return true;
  }
  manda(ya) { const y = this.yo, a = performance.now(), k = [Math.round(y.x), Math.round(y.y), y.dir, y.mov].join(); if (k === this.env.k || (!ya && a - this.env.t < 66)) return; this.env = { t: a, k }; this.canal.enviar(['m', Math.round(y.x), Math.round(y.y), 0, -1, y.dir, y.mov]); }
  espejo(y) { return { ...this.srv, x: y.x, y: y.y, id: this.id, on: true, caido: this.caido, hace: null }; }
  busca(S, p) { return objetivo(S, p); }
  camina(a, ms, [cx, cy], V, y) {
    if (!this.caido && !this.hace) { paso(y, cx, cy, ms, { inclina: V.inclina }); if (y.mov && a - (this.pasoEn || 0) > 225) { this.pasoEn = a; this.son?.('paso'); } }
    else if (y.mov) { y.mov = 0; y.vx = y.vy = 0; }
  }
  tablero(V, a) {
    if (this.hace?.q === 'picar' && a - (this.tacEn || 0) > 170) { this.tacEn = a; this.son?.('tac'); }
    const N = NIVELES[this.inicio.nivel], olla = [0, 1, 2].filter(i => V.e[i].c.length > 1 && !V.e[i].l).length;
    this.son?.ambiente?.({ fuego: V.fuegos.length > 0 && !this.fin, hierve: olla && !this.fin, apuro: V.fuegos.length + V.gaviotas.length / 3 + V.pedidos.filter(o => o.t < 16000).length, fin: !!this.fin });
    this.avisa.hud({ cocina: 1, avance: V.avance, servidos: V.servidos, meta_: V.meta, libre: !!N.libre, seg: Math.floor(V.t / 1000), casco: V.casco, pedidos: V.pedidos, combo: V.combo, comboT: V.comboT, enlace: V.fase === 'enlace', enlaceP: V.enlaceP, meta: this.meta, hace: this.hace?.q, caido: this.caido, bolsa: this.srv?.bolsa, carga: this.srv?.carga, enfria: Math.max(0, this.enfria - a), gente: V.activos, ping: this.ping });
  }
}
