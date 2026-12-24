// Utilidades del lienzo: imágenes, sellos de luz y formas que se repiten.
// Los iPhone con iOS 15 no traen roundRect
if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r = 0) { r = Math.min(typeof r === 'number' ? r : r[0] || 0, w / 2, h / 2); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); };
const listas = new Map();
export function imagen(src) {
  if (!listas.has(src)) listas.set(src, new Promise((ok, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = () => { listas.delete(src); no(new Error('No cargó ' + src)); }; i.src = src; }));
  return listas.get(src);
}
export const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
export const lim = (v, a, b) => Math.max(a, Math.min(b, v));
export const mezcla = (a, b, t) => a + (b - a) * t;
export const suave = t => t * t * (3 - 2 * t);
export const azar = semilla => () => ((semilla = (semilla * 16807) % 2147483647) - 1) / 2147483646;

const sellos = new Map();
/** Disco de luz con borde difuso, ya pintado. Se dibuja barato todas las veces que haga falta. */
export function sello(color, dentro = 1) {
  const k = color + dentro; if (sellos.has(k)) return sellos.get(k);
  const c = lienzo(128, 128), x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64), [r, gg, b] = rgb(color);
  g.addColorStop(0, `rgba(${r},${gg},${b},${dentro})`); g.addColorStop(.4, `rgba(${r},${gg},${b},${dentro * .42})`); g.addColorStop(1, `rgba(${r},${gg},${b},0)`); x.fillStyle = g; x.fillRect(0, 0, 128, 128); sellos.set(k, c); return c;
}
export const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
export const luz = (x, px, py, r, color, a = 1) => { x.globalAlpha = a; x.drawImage(sello(color), px - r, py - r, r * 2, r * 2); x.globalAlpha = 1; };
/** Vapor o espuma: bola suave con algo de cuerpo. */
let bola; export function bolita() { if (bola) return bola; bola = lienzo(64, 64); const x = bola.getContext('2d'), g = x.createRadialGradient(26, 24, 2, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.62, 'rgba(246,240,255,.92)'); g.addColorStop(1, 'rgba(214,200,240,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return bola; }

export function destello(x, px, py, r) { const q = r * .16; x.beginPath(); x.moveTo(px, py - r); x.quadraticCurveTo(px + q, py - q, px + r, py); x.quadraticCurveTo(px + q, py + q, px, py + r); x.quadraticCurveTo(px - q, py + q, px - r, py); x.quadraticCurveTo(px - q, py - q, px, py - r); x.fill(); }
export function estrella(x, px, py, r, giro = 0) { x.beginPath(); for (let i = 0; i < 10; i++) { const a = giro - Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .46 : r; x[i ? 'lineTo' : 'moveTo'](px + Math.cos(a) * q, py + Math.sin(a) * q); } x.closePath(); x.fill(); }
export function pastilla(x, a, b, w, h, r) { x.beginPath(); x.roundRect(a, b, w, h, r); }

/** Llama viva: tres lenguas, una dentro de otra. */
const LENGUAS = [['#ff6a2b', 1], ['#ffb03a', .68], ['#fff3b8', .36]];
export function llama(x, px, py, w, h, t, s = 0) {
  for (const [c, k] of LENGUAS) {
    const W = w * k, H = h * (k * .86 + .14) * (1 + Math.sin(t * .013 + s) * .09 + Math.sin(t * .031 + s * 2.3) * .06), v = Math.sin(t * .011 + s * 1.7) * W * .22;
    x.fillStyle = c; x.beginPath(); x.moveTo(px - W * .5, py - W * .12);
    x.bezierCurveTo(px - W * .62, py - H * .42, px - W * .12 + v * .4, py - H * .5, px + v, py - H);
    x.bezierCurveTo(px + W * .16 + v * .5, py - H * .62, px + W * .66, py - H * .4, px + W * .5, py - W * .12);
    x.bezierCurveTo(px + W * .4, py + W * .1, px - W * .4, py + W * .1, px - W * .5, py - W * .12); x.fill();
  }
}
/** Hilo de luz entre puntos, con brillos que lo recorren. */
export function hilo(x, pts, color, t, grueso = 1) {
  const trazo = () => { x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]); x.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + Math.min(70, d * .14) + Math.sin(t * .004 + i) * 6, b[0], b[1]); } x.stroke(); };
  const [afuera, dentro] = color === 'arcoiris' ? [`hsl(${(t * .12) % 360} 95% 72%)`, '#ffffff'] : color; x.lineCap = 'round'; x.lineJoin = 'round';
  x.strokeStyle = afuera; x.globalAlpha = .2; x.lineWidth = 24 * grueso; trazo(); x.globalAlpha = .45; x.lineWidth = 12 * grueso; trazo(); x.globalAlpha = 1; x.strokeStyle = dentro; x.lineWidth = 5 * grueso; trazo();
  x.fillStyle = '#fff'; for (let i = 1; i < pts.length; i++) for (let k = 0; k < 2; k++) { const u = (t * .0007 + k * .5 + i * .3) % 1, [a, b] = [pts[i - 1], pts[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2 + Math.min(70, d * .14) + Math.sin(t * .004 + i) * 6; destello(x, (1 - u) ** 2 * a[0] + 2 * (1 - u) * u * cx + u * u * b[0], (1 - u) ** 2 * a[1] + 2 * (1 - u) * u * cy + u * u * b[1], 15 * grueso); }
}
