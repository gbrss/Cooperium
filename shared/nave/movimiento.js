// Cómo se camina y se trepa. El mismo paso lo dan el navegador (tu personaje) y el servidor (los robots).
import { CUBIERTAS, ESCALERAS } from './mapa.js';

export const VEL = 335, SUBE = 285, BAJA = 460, IMAN = 172;
const lim = (v, a, b) => Math.max(a, Math.min(b, v));

/** La escalera que sirve para ir en esa dirección desde esta cubierta. */
export function escaleraCerca(d, x, haciaArriba, radio = IMAN) {
  let m = -1, dist = radio;
  ESCALERAS.forEach((e, i) => { if ((haciaArriba ? e.b : e.a) !== d) return; const q = Math.abs(e.x - x); if (q <= dist) { dist = q; m = i; } });
  return m;
}
/**
 * Avanza a p (x, y, d, esc, vx, dir, mov) según la palanca. mov: 0 quieto, 1 camina, 2 trepa.
 * factor = rapidez; inclina = la nave ladeada; impulso = empujón que se gasta solo (p.imp).
 */
export function paso(p, jx, jy, ms, { factor = 1, inclina = 0 } = {}) {
  const s = ms / 1000;
  if (p.esc >= 0) {
    const e = ESCALERAS[p.esc], ya = CUBIERTAS[e.a].y, yb = CUBIERTAS[e.b].y;
    p.x += (e.x - p.x) * Math.min(1, s * 16);
    let vy = jy < -.3 ? -SUBE : jy > .3 ? BAJA : 0; if (vy) p.va = Math.sign(vy);
    // con la palanca hacia un lado termina de llegar al piso más cercano o al que iba, y sigue caminando
    if (!vy && Math.abs(jx) > .5) vy = p.y - ya < 34 ? -SUBE : yb - p.y < 60 ? BAJA : p.va < 0 ? -SUBE : BAJA;
    p.y += vy * factor * s; p.mov = vy ? 2 : 3; p.vx = 0; p.imp = 0;
    if (p.y <= ya) { p.y = ya; p.d = e.a; p.esc = -1; } else if (p.y >= yb) { p.y = yb; p.d = e.b; p.esc = -1; }
    return p;
  }
  const c = CUBIERTAS[p.d];
  if (Math.abs(jy) > .42 && Math.abs(jy) > Math.abs(jx) * .75) {
    const i = escaleraCerca(p.d, p.x, jy < 0);
    if (i >= 0) {
      const q = ESCALERAS[i].x - p.x;
      if (Math.abs(q) < 15) { p.esc = i; p.va = jy < 0 ? -1 : 1; p.vx = 0; p.y += jy < 0 ? -1 : 1; p.mov = 2; return p; }
      jx = Math.sign(q) * Math.min(1, Math.max(.45, Math.abs(q) / 60));
    }
  }
  const meta = lim(jx, -1, 1) * VEL * factor;
  p.vx = (p.vx || 0) + (meta - (p.vx || 0)) * Math.min(1, s * 15);
  if (Math.abs(p.vx) < 4 && !meta) p.vx = 0;
  let vx = p.vx + inclina * 165;
  if (p.imp) { vx += p.imp; p.imp *= Math.pow(.002, s); if (Math.abs(p.imp) < 30) p.imp = 0; }
  p.x = lim(p.x + vx * s, c.x0, c.x1); p.y = c.y;
  if (Math.abs(jx) > .12) p.dir = jx < 0 ? -1 : 1;
  p.mov = Math.abs(p.vx) > 40 ? 1 : 0;
  return p;
}

/** Costo y próxima escalera para llegar de una cubierta a otra. */
export function ruta(d, x, d2, x2) {
  if (d === d2) return { costo: Math.abs(x - x2), esc: -1 };
  const arriba = d2 < d; let m = { costo: Infinity, esc: -1 };
  ESCALERAS.forEach((e, i) => {
    if ((arriba ? e.b : e.a) !== d) return;
    const r = ruta(arriba ? e.a : e.b, e.x, d2, x2), costo = Math.abs(e.x - x) + (arriba ? 330 : 210) + r.costo;
    if (costo < m.costo) m = { costo, esc: i };
  });
  return m;
}
/** Palanca que lleva a un robot hacia su meta. */
export function guiar(p, d2, x2, cerca = 12) {
  if (p.esc >= 0) { const e = ESCALERAS[p.esc]; const baja = d2 >= e.b; return [0, baja ? 1 : -1]; }
  if (p.d === d2) { const q = x2 - p.x; return Math.abs(q) <= cerca ? [0, 0] : [Math.sign(q) * Math.min(1, Math.max(.35, Math.abs(q) / 45)), 0]; }
  const { esc } = ruta(p.d, p.x, d2, x2), q = ESCALERAS[esc].x - p.x;
  return Math.abs(q) < 14 ? [0, d2 < p.d ? -1 : 1] : [Math.sign(q) * Math.min(1, Math.max(.4, Math.abs(q) / 45)), 0];
}
