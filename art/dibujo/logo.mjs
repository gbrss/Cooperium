import { readFileSync } from 'node:fs';
import opentype from 'opentype.js';
import { vol, flat, stroke, ell, shift, uid, INK, sh, li, g } from './core.mjs';
const buf = readFileSync(new URL('../../node_modules/@fontsource/bagel-fat-one/files/bagel-fat-one-latin-400-normal.woff', import.meta.url));
const font = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
const r = n => +n.toFixed(1);
export function glyphs(text, size, x = 0, y = 0, track = 0) {
  const k = size / font.unitsPerEm, out = [];
  for (const ch of text) {
    const gl = font.charToGlyph(ch), p = gl.getPath(x, y, size); let d = '';
    for (const c of p.commands) d += c.type === 'Z' ? 'Z' : c.type === 'M' || c.type === 'L' ? `${c.type}${r(c.x)} ${r(c.y)}` : c.type === 'Q' ? `Q${r(c.x1)} ${r(c.y1)} ${r(c.x)} ${r(c.y)}` : `C${r(c.x1)} ${r(c.y1)} ${r(c.x2)} ${r(c.y2)} ${r(c.x)} ${r(c.y)}`;
    out.push({ ch, d, x, w: gl.advanceWidth * k }); x += gl.advanceWidth * k + track;
  }
  return { list: out, w: x - track };
}
const ringD = (cx, cy, R, r0) => ell(cx, cy, R, R * 1.0) + ell(cx, cy, r0, r0);
/** Logotipo: las dos O son dos argollas enlazadas, una por jugador. */
export function logo({ size = 150, face = '#fff8ea', a = '#ff6b3d', b = '#19b5b0', edge = INK, depth = 11, rim = 13 } = {}) {
  const C = glyphs('C', size), capH = size * .70;
  const R = capH * .655, r0 = R * .605, cy = -capH / 2, gap = R * 1.08;
  const x1 = C.w + R * .95, x2 = x1 + gap;
  const P = glyphs('PERIUM', size, x2 + R * .98 + size * .02, 0, size * .004);
  const parts = [...C.list.map(o => [o.d, face]), ...P.list.map(o => [o.d, face])];
  const o1 = ringD(x1, cy, R, r0), o2 = ringD(x2, cy, R, r0), W = P.w;
  const all = [...parts.flatMap(p => p[0].split('Z').filter(Boolean).map(q => q + 'Z')), ell(x1, cy, R, R), ell(x2, cy, R, R)];
  let s = '';
  // canto oscuro con grosor
  for (let i = depth; i >= 0; i -= 2) s += all.map(d => `<path d="${shift(d, 0, i)}" fill="${edge}" stroke="${edge}" stroke-width="${rim}" stroke-linejoin="round"/>`).join('');
  for (const o of P.list) if ('PR'.includes(o.ch)) s += flat(ell(o.x + o.w * .5, -capH * .64, o.w * .26, capH * .2), edge);
  s += parts.map(([d, c]) => vol(d, c, { s: size * .035, r: size * .016, shc: '#b7a6dd', so: .75, ro: .9, lic: '#ffffff' })).join('');
  const ring = (d, c) => `<g fill-rule="evenodd" clip-rule="evenodd">${vol(d, c, { s: size * .045, r: size * .022 }).replace(/<path d="([^"]*)"(?![^>]*fill-rule)/g, '<path fill-rule="evenodd" clip-rule="evenodd" d="$1"')}</g>`;
  const id = uid('L'), mx = (x1 + x2) / 2;
  const gapLine = (d, w) => `<path d="${d}" fill="none" stroke="${edge}" stroke-width="${w}"/>`;
  s += flat(ell(x1, cy, r0 + 1), edge) + flat(ell(x2, cy, r0 + 1), edge);
  s += ring(o1, a) + gapLine(ell(x2, cy, R + 2.5), 6) + gapLine(ell(x2, cy, r0 - 2.5), 5) + ring(o2, b);
  // la primera argolla vuelve a pasar por encima abajo: quedan enlazadas
  s += `<clipPath id="${id}"><path d="M${r(x1 - R * 1.4)} ${r(cy)}L${r(x1 + R * 1.4)} ${r(cy)}L${r(x1 + R * 1.4)} ${r(cy + R * 1.5)}L${r(x1 - R * 1.4)} ${r(cy + R * 1.5)}Z"/></clipPath><g clip-path="url(#${id})">${gapLine(ell(x1, cy, R + 2.5), 6)}${gapLine(ell(x1, cy, r0 - 2.5), 5)}${ring(o1, a)}</g>`;
  return { s, w: W, h: capH };
}
export const label = (text, size, fill, { x = 0, y = 0, anchor = 'start', track = 0, edge = '', ew = 0 } = {}) => {
  const G = glyphs(text, size, 0, 0, track), dx = anchor === 'middle' ? x - G.w / 2 : anchor === 'end' ? x - G.w : x;
  const d = G.list.map(o => o.d).join('');
  return g((edge ? `<path d="${d}" fill="${edge}" stroke="${edge}" stroke-width="${ew}" stroke-linejoin="round"/>` : '') + flat(d, fill), `translate(${r(dx)} ${y})`);
};
