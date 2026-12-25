// Cómo se camina por la cocina. El mismo paso lo dan el navegador (tu personaje) y el servidor (los robots).
import { SUELO, ISLA, CUERPO } from './mapa.js';

export const VEL = 345;
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
const I = { x0: ISLA.x0 - CUERPO, x1: ISLA.x1 + CUERPO, y0: ISLA.y0 - 18, y1: ISLA.y1 + 22 };
export const choca = (x, y) => x > I.x0 && x < I.x1 && y > I.y0 && y < I.y1;

/** Avanza a p (x, y, vx, vy, dir, mov) según la palanca. impulso = empujón que se gasta solo (p.ix, p.iy). */
export function paso(p, jx, jy, ms, { factor = 1, inclina = 0 } = {}) {
  const s = ms / 1000, m = Math.hypot(jx, jy), k = m > 1 ? 1 / m : 1, e = Math.min(1, s * 15);
  p.vx = (p.vx || 0) + (jx * k * VEL * factor - (p.vx || 0)) * e; p.vy = (p.vy || 0) + (jy * k * VEL * .9 * factor - (p.vy || 0)) * e;
  if (!m) { if (Math.abs(p.vx) < 4) p.vx = 0; if (Math.abs(p.vy) < 4) p.vy = 0; }
  let vx = p.vx + inclina * 150, vy = p.vy;
  if (p.ix || p.iy) { vx += p.ix || 0; vy += p.iy || 0; const g = Math.pow(.002, s); p.ix = (p.ix || 0) * g; p.iy = (p.iy || 0) * g; if (Math.hypot(p.ix, p.iy) < 30) p.ix = p.iy = 0; }
  let x = lim(p.x + vx * s, SUELO.x0, SUELO.x1), y = lim(p.y + vy * s, SUELO.y0, SUELO.y1);
  // contra el mesón se resbala por el borde
  if (choca(x, y)) { if (!choca(p.x, y)) x = p.x <= I.x0 ? I.x0 : p.x >= I.x1 ? I.x1 : p.x; else if (!choca(x, p.y)) y = p.y <= I.y0 ? I.y0 : p.y >= I.y1 ? I.y1 : p.y; else { x = p.x; y = p.y; } }
  if (choca(x, y)) { const l = [[x - I.x0, () => x = I.x0], [I.x1 - x, () => x = I.x1], [y - I.y0, () => y = I.y0], [I.y1 - y, () => y = I.y1]].sort((a, b) => a[0] - b[0]); l[0][1](); }
  p.x = x; p.y = y; if (Math.abs(jx) > .15) p.dir = jx < 0 ? -1 : 1; p.mov = Math.hypot(p.vx, p.vy) > 40 ? 1 : 0; return p;
}

/* ---------- caminos: el mesón tiene cuatro esquinas y nada más ---------- */
const M = 8, ESQ = [[I.x0 - M, I.y0 - M], [I.x1 + M, I.y0 - M], [I.x1 + M, I.y1 + M], [I.x0 - M, I.y1 + M]];
function libre(ax, ay, bx, by) { const d = Math.hypot(bx - ax, by - ay), n = Math.ceil(d / 14); for (let i = 1; i < n; i++) { const u = i / n; if (choca(ax + (bx - ax) * u, ay + (by - ay) * u)) return false; } return true; }
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** Distancia real y primer punto hacia donde caminar. */
export function ruta(x, y, bx, by) {
  const a = [x, y], b = [bx, by]; if (libre(x, y, bx, by)) return { costo: dist(a, b), a: b };
  let m = { costo: Infinity, a: b };
  for (let i = 0; i < 4; i++) { if (!libre(x, y, ...ESQ[i])) continue; for (const g of [1, 3]) { let c = dist(a, ESQ[i]), k = i; for (let q = 0; q < 4; q++) { if (libre(...ESQ[k], bx, by)) { c += dist(ESQ[k], b); if (c < m.costo) m = { costo: c, a: ESQ[i] }; break; } const s = (k + g) % 4; c += dist(ESQ[k], ESQ[s]); k = s; } } }
  return m;
}
/** Palanca que lleva a un robot hacia su meta. */
export function guiar(p, x, y, cerca = 12) {
  if (Math.hypot(x - p.x, y - p.y) <= cerca) return [0, 0]; const { a } = ruta(p.x, p.y, x, y), dx = a[0] - p.x, dy = a[1] - p.y, d = Math.hypot(dx, dy) || 1, f = Math.min(1, Math.max(.4, d / 40)); return [dx / d * f, dy / d * f];
}
/** Dónde se para alguien para usar un puesto. */
export function lugar(q, x, y) {
  if (q.y < SUELO.y0) return [q.x, SUELO.y0 + 6]; if (q.y > SUELO.y1) return [q.x, SUELO.y1 - 6]; if (q.x < SUELO.x0) return [SUELO.x0 + 6, q.y]; if (q.x > SUELO.x1) return [SUELO.x1 - 6, q.y];
  const u = [q.x, I.y0 - 4], d = [q.x, I.y1 + 4]; return ruta(x, y, ...u).costo <= ruta(x, y, ...d).costo ? u : d;
}
