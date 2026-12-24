// Herramientas de exportación: pasa los dibujos (SVG) a WebP y arma láminas de cuadros para el juego.
import sharp from 'sharp';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { svg, resetIds } from './dibujo/core.mjs';

export const raiz = new URL('../public/', import.meta.url).pathname;
const carpeta = f => mkdirSync(dirname(f), { recursive: true });
/** Dibujo → píxeles. vb = [x, y, ancho, alto] en unidades; k = píxeles por unidad. */
export const pintar = (inner, vb, k = 1) => sharp(Buffer.from(svg(inner, vb.join(' '), Math.ceil(vb[2] * k), Math.ceil(vb[3] * k))), { unlimited: true });
/** Caja justa de lo pintado. */
export async function caja(inner, zona = [-420, -700, 840, 840], k = 1) {
  const { data, info } = await pintar(inner, zona, k).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) if (data[(y * info.width + x) * 4 + 3] > 3) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return null;
  return [Math.floor(zona[0] + x0 / k) - 2, Math.floor(zona[1] + y0 / k) - 2, Math.ceil((x1 - x0) / k) + 5, Math.ceil((y1 - y0) / k) + 5];
}
export async function guardar(img, ruta, q = 88) { const f = raiz + ruta; carpeta(f); await img.webp({ quality: q, alphaQuality: 92, effort: 6 }).toFile(f); }
/** Un dibujo suelto, recortado a su caja. Devuelve la caja. */
export async function suelto(inner, ruta, { k = 2, q = 88, vb = null, zona } = {}) { resetIds(); vb ||= await caja(inner, zona); await guardar(pintar(inner, vb, k), ruta, q); return vb; }

/** Diferencia entre dos dibujos del mismo tamaño: sirve para guardar solo la cara que cambia. */
export async function diferencia(a, b, zona, k) {
  const [p, q] = await Promise.all([a, b].map(s => pintar(s, zona, k).ensureAlpha().raw().toBuffer({ resolveWithObject: true })));
  const { width: W, height: H } = p.info; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; if (Math.abs(p.data[i] - q.data[i]) + Math.abs(p.data[i + 1] - q.data[i + 1]) + Math.abs(p.data[i + 2] - q.data[i + 2]) + Math.abs(p.data[i + 3] - q.data[i + 3]) > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
  if (x1 < 0) return null;
  const e = 2; x0 = Math.max(0, x0 - e); y0 = Math.max(0, y0 - e); x1 = Math.min(W - 1, x1 + e); y1 = Math.min(H - 1, y1 + e);
  return { left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1, buf: await sharp(q.data, { raw: { width: W, height: H, channels: 4 } }).extract({ left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 }).png().toBuffer() };
}

/**
 * Lámina: junta muchos dibujos en una imagen. piezas = { nombre: dibujo | { buf, x, y } }.
 * Devuelve cuadros [sx, sy, ancho, alto, dx, dy]: dx, dy van desde el origen del dibujo, en unidades.
 */
export async function lamina(piezas, ruta, { k = .8, q = 88, zona = [-420, -700, 840, 840], ancho = 1024 } = {}) {
  const L = [];
  for (const [n, p] of Object.entries(piezas)) {
    if (p?.buf) { L.push({ n, buf: p.buf, w: p.width, h: p.height, dx: p.x, dy: p.y }); continue; }
    if (!p) continue;
    const { data, info } = await pintar(p, zona, k).ensureAlpha().png().toBuffer({ resolveWithObject: true });
    const c = await sharp(data).raw().toBuffer(); let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) if (c[(y * info.width + x) * 4 + 3] > 2) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) continue;
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    L.push({ n, buf: await sharp(data).extract({ left: x0, top: y0, width: w, height: h }).png().toBuffer(), w, h, dx: zona[0] + x0 / k, dy: zona[1] + y0 / k });
  }
  L.sort((a, b) => b.h - a.h); let x = 2, y = 2, fila = 0, W = 0; const cuadros = {};
  for (const p of L) { if (x + p.w + 2 > ancho) { x = 2; y += fila + 4; fila = 0; } p.sx = x; p.sy = y; x += p.w + 4; fila = Math.max(fila, p.h); W = Math.max(W, x); cuadros[p.n] = [p.sx, p.sy, p.w, p.h, +p.dx.toFixed(1), +p.dy.toFixed(1)]; }
  const H = y + fila + 2;
  await guardar(sharp({ create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite(L.map(p => ({ input: p.buf, left: p.sx, top: p.sy }))), ruta, q);
  return { k, w: W, h: H, c: cuadros };
}
export const json = (ruta, o) => { const f = new URL('../' + ruta, import.meta.url).pathname; carpeta(f); writeFileSync(f, JSON.stringify(o)); };
