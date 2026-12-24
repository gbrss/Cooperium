// Enseña jugando: una frase corta y una flecha, solo mientras hace falta. Lo aprendido se recuerda en el equipo.
import { PUESTOS, CAJAS, CUBIERTAS } from '../../../shared/nave/mapa.js';
const CLAVE = 'cooperium-guia', lee = () => { try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch { return {}; } }, guarda = o => { try { localStorage.setItem(CLAVE, JSON.stringify(o)); } catch {} };
const cerca = (l, p) => l.sort((a, b) => Math.abs(a.d - p.d) * 400 + Math.abs(a.x - p.x) - Math.abs(b.d - p.d) * 400 - Math.abs(b.x - p.x))[0];

export class Guia {
  constructor(P, nivel) { this.P = P; this.nivel = nivel; this.s = lee(); this.flecha = null; this.tip = null; this.mudo = 0; }
  sabe(k, n = 2) { return (this.s[k] || 0) >= n; }
  aprende(k) { this.s[k] = (this.s[k] || 0) + 1; guarda(this.s); }
  evento(v, yo) {
    if (v.e === 'combo' && v.n === 3 && !this.sabe('combo', 1)) { this.aprende('combo'); this.aparte = { t: '¡Combo! Crece si se turnan para arreglar', h: performance.now() + 4200 }; }
    if (!yo) return; if (v.e === 'cafe') this.aprende('saco'); if (v.e === 'listo') this.aprende(v.tipo); if (v.e === 'rebote') this.aprende('rebote'); if (v.e === 'atrapa') this.aprende('pelusa'); if (v.e === 'puesto') this.aprende('escudo'); if (v.e === 'orden') this.aprende('lata'); if (v.e === 'hallazgo') this.aprende('ojo'); if (v.e === 'embiste' || v.e === 'bolsillo') this.aprende('habilidad');
  }
  di(t, f = null) { this.nuevo = t; this.nf = f; }
  /** Elige una sola cosa que decir, la más útil para este momento. */
  mira(V, p, meta, a) {
    this.nuevo = null; this.nf = null; const T = 'ontouchstart' in window, ap = T ? 'Mantén apretado el botón' : 'Mantén Espacio', to = T ? 'Toca el botón' : 'Aprieta Espacio';
    if (p.mov) this.camino = (this.camino || 0) + 1; if (this.camino === 40 && !this.s.camina) this.aprende('camina');
    const f = t => cerca(V.fallas.filter(f => f.tipo === t), p), solo = V.activos.filter(q => q.id !== 100).length < 2, lata = V.activos.some(q => q.id === 100);
    if (p.caido) this.di(solo && !lata ? 'Ya te levantas...' : 'Pide ayuda: alguien puede levantarte');
    else if (V.fase === 'enlace') { const l = cerca(V.luces.filter(l => !l.q || l.q === p.id), p); this.di(V.luces.every(l => l.q) ? '¡No suelten!' : 'Párate en una luz y mantén apretado', l && { x: l.x, d: l.d }); }
    else if (p.puesto) this.di(this.sabe('rebote', 3) ? null : T ? 'Gira la palanca hacia las piedras' : 'Con las flechas, apunta hacia las piedras');
    else if (!this.s.camina) this.di(T ? 'Muévete con el pulgar izquierdo' : 'Muévete con las flechas o WASD');
    else if (p.carga === 'saco' && !this.sabe('saco')) this.di(p.d < 3 ? 'Baja con el café hasta la caldera' : to + ' para echar el café', { x: 700, d: 3, y: 1180 });
    else if (V.presion < 70 && !this.sabe('saco') && !V.fallas.length) this.di(p.d === 2 ? to + ' junto a los sacos' : 'Sube por un saco de café: falta presión', { x: PUESTOS.sacos.x, d: 2, y: 1030 });
    else {
      const ca = f('cable'), fu = f('fuego'), gr = f('grieta'), va = f('fuga');
      if (ca && !this.sabe('cable')) { const k = [ca.a, ca.b].map(i => CAJAS[i]), libre = [!ca.qa || ca.qa === p.id ? k[0] : null, !ca.qb || ca.qb === p.id ? k[1] : null].filter(Boolean); this.di(meta?.hacer === 'conectar' ? ap + (lata || !solo ? ': falta alguien en la otra punta' : '') : 'Cables cortados: uno en cada punta', cerca(libre, p) || null); }
      else if (fu && !this.sabe('fuego')) { const e = cerca(V.cosas.filter(c => c.tipo === 'extintor'), p); this.di(p.carga === 'extintor' ? (meta?.hacer === 'apagar' ? ap + ' para apagar' : 'Acércate al fuego') : 'Fuego: busca el extintor', p.carga === 'extintor' ? { x: fu.x, d: fu.d } : e && { x: e.x, d: e.d, y: CUBIERTAS[e.d].y - 170 }); }
      else if (gr && !this.sabe('grieta')) this.di(p.carga === 'parche' ? (meta?.hacer === 'parchar' ? ap + ' para parchar' : 'Lleva el parche a la grieta') : 'Grieta: toma un parche de la caja roja', p.carga === 'parche' ? { x: gr.x, d: gr.d, y: CUBIERTAS[gr.d].y - 260 } : { x: 700, d: 1, y: 690 });
      else if (va && !this.sabe('fuga')) this.di(meta?.hacer === 'reparar' ? ap + ' para reparar' : 'Fuga de vapor: ve a sellarla', { x: va.x, d: va.d, y: CUBIERTAS[va.d].y - 236 });
      else if (V.rocas.some(r => !r[5]) && !V.escudo.op && !this.sabe('escudo', 1)) this.di('Sube al escudo y ' + to.toLowerCase(), { x: 700, d: 0, y: 340 });
      else if (V.pelusas.some(q => q.e !== 3) && !this.sabe('pelusa')) { const q = cerca(V.pelusas.filter(q => q.e !== 3), p); this.di(meta?.hacer === 'atrapar' ? to + ': ¡fuera!' : 'Un polizón: acércate y échalo', { x: q.x, d: q.d, y: CUBIERTAS[q.d].y - 130 }); }
      else if (lata && solo && V.fallas.length > 1 && !this.sabe('lata', 1)) this.di(T ? 'Toca una falla para mandar a Lata' : 'Haz clic en una falla para mandar a Lata');
      else if (p.char === 'ola' && V.halla && !this.sabe('ojo', 2)) this.di('Solo tú ves ese repuesto: recógelo', { x: V.halla.x, d: V.halla.d, y: CUBIERTAS[V.halla.d].y - 120 });
      else if (['miga', 'boldo'].includes(p.char) && !this.sabe('habilidad', 1) && V.t > 25000 && V.fallas.length < 2) this.di(p.char === 'miga' ? 'El botón chico es tu embestida' : p.carga ? 'El botón chico guarda esto en la boca' : null);
    }
    if (!this.nuevo && this.aparte && a < this.aparte.h) this.di(this.aparte.t);
    this.flecha = this.nf; if (this.nuevo !== this.tip && a > this.mudo) { this.tip = this.nuevo; this.mudo = a + 350; this.P.avisa.tip(this.tip); }
  }
}
