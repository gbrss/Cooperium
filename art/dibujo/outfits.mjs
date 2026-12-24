import { vol, flat, stroke, g, ell, blob, line, poly, limb, rrect, cloudy, sh, li, uid, INK } from './core.mjs';
/* Un traje = una pieza en la cabeza + una en el cuerpo. */

/** Casco burbuja: (cx, cy, rx, ry) alrededor de la cabeza, con collar abajo. */
export function burbuja(cx, cy, rx, ry, { ring = '#f08a4b', neck = .52 } = {}) {
  const d = ell(cx, cy, rx, ry), c = uid('b');
  const y = cy + ry * .86;
  return {
    back: flat(d, '#bfeaff', .16),
    front: `<clipPath id="${c}"><path d="${d}"/></clipPath><g clip-path="url(#${c})">${flat(`M-3000 -3000L6000 -3000L6000 6000L-3000 6000Z${ell(cx - rx * .08, cy - ry * .08, rx * .96, ry * .96)}`, '#9fdcf5', .34, 'fill-rule="evenodd"')}</g>` + stroke(d, '#ffffff', 3.4, .85)
      + stroke(line([[cx - rx * .78, cy - ry * .12], [cx - rx * .62, cy - ry * .5], [cx - rx * .3, cy - ry * .78]]), '#ffffff', rx * .085, .85) + flat(ell(cx - rx * .72, cy + ry * .12, rx * .05), '#fff', .85)
      + vol(blob([[cx - rx * neck, y - 5], [cx, y + 5], [cx + rx * neck, y - 5], [cx + rx * (neck + .05), y + 9], [cx, y + 21], [cx - rx * (neck + .05), y + 9]]), ring, { s: 5, r: 3 }),
  };
}
export const tubo = (x, y, w, h, ring = '#f08a4b') => {
  const d = rrect(x, y, w, h, w / 2);
  return { back: flat(d, '#bfeaff', .16), front: flat(d + rrect(x + 5, y + 5, w - 12, h - 12, w / 2 - 6), '#9fdcf5', .34, 'fill-rule="evenodd"') + stroke(d, '#fff', 3.4, .85) + stroke(line([[x + 15, y + h * .5], [x + 14, y + h * .28], [x + 34, y + 20]]), '#fff', 8, .85) + vol(rrect(x + w * .2, y + h - 12, w * .6, 17, 8), ring, { s: 4, r: 3 }) };
};
export const cajita = (x, y, k = 1) => g(vol(rrect(-19, -13, 38, 26, 7), '#fff1d6', { s: 4, r: 2, shc: '#a78fc0' }) + flat(ell(-9, -3, 4), '#ff5f6d') + flat(ell(1, -3, 4), '#ffd154') + flat(ell(11, -3, 4), '#45d6c4') + stroke('M-11 6L11 6', '#c9b6d8', 3), `translate(${x} ${y}) scale(${k})`);

/** Gorro de chef */
export const gorroChef = (x, y, k = 1, rot = 0) => g(vol(blob([[-34, -14], [-54, -34], [-46, -60], [-22, -64], [-4, -82], [22, -76], [30, -60], [52, -54], [54, -30], [34, -14]]), '#fffaf0', { s: 9, r: 4, shc: '#a79ccf' }) + stroke(line([[-16, -22], [-20, -40]]), '#d5cbe6', 3) + stroke(line([[6, -22], [6, -46]]), '#d5cbe6', 3) + stroke(line([[24, -22], [28, -36]]), '#d5cbe6', 3) + vol(blob([[-36, -20], [0, -13], [36, -20], [34, 2], [0, 9], [-34, 2]]), '#fffaf0', { s: 4, r: 3, shc: '#a79ccf' }), `translate(${x} ${y}) rotate(${rot}) scale(${k})`);
/** Delantal: contorno propio del cuerpo. */
export const delantal = (pts, { c = '#e2574c', pocket = null } = {}) => vol(blob(pts), '#fff6e6', { s: 6, r: 3, shc: '#b393b8', inner: stroke(blob(pts), c, 11) }) + (pocket ? vol(rrect(pocket[0] - 20, pocket[1] - 12, 40, 26, 7), c, { s: 3, r: 2 }) : '');

/** Balde de playa como casco */
export function balde(x, y, k = 1, c = '#ff6b5a', rot = 0, band = '#fff3d6') {
  return g(vol(poly([[-50, 0], [-38, -66], [38, -66], [50, 0]]), c, { s: 10, r: 4, inner: flat('M-70 -34L70 -34L70 -20L-70 -20Z', band, .9) }) + vol(rrect(-40, -74, 80, 13, 6), sh(c, .35), { s: 3, r: 2 }) + vol(rrect(-58, -8, 116, 16, 8), c, { s: 4, r: 3 }) + flat(starPath(0, -46, 13), band), `translate(${x} ${y}) rotate(${rot}) scale(${k})`);
}
export const starPath = (x, y, r, r2 = r * .46) => poly([...Array(10)].map((_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r2 : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }));
export const pala = (x, y, rot = 0, k = 1, c = '#ffcf3f') => g(vol(rrect(-5, -8, 10, 74, 5), c, { s: 3, r: 2 }) + vol(rrect(-15, 58, 30, 12, 6), c, { s: 3, r: 2 }) + vol(blob([[-22, -16, .4], [22, -16, .4], [24, -52], [12, -78], [0, -84], [-12, -78], [-24, -52]]), c, { s: 7, r: 4, inner: stroke('M0 -72L0 -24', sh(c, .8), 4, .6) }), `translate(${x} ${y}) rotate(${rot}) scale(${k})`);
export const tapa = (x, y, k = 1) => g(vol(ell(0, 0, 47, 47), '#cfd6e8', { s: 10, r: 5, shc: '#5b5c8c', inner: stroke(ell(0, 0, 35, 35), '#aab3d0', 4) }) + vol(ell(0, 0, 13, 13), '#3c2a52', { s: 4, r: 3 }), `translate(${x} ${y}) scale(${k})`);

/** Escafandra de bronce */
export function escafandra(cx, cy, rx, ry) {
  const br = '#e3a848';
  return {
    back: vol(ell(cx, cy - 4, rx + 13, ry + 14), br, { s: 14, r: 6 }) + vol(rrect(cx - 13, cy - ry - 30, 26, 22, 6), br, { s: 4, r: 3 }),
    front: flat(ell(cx, cy, rx + 3, ry + 3) + ell(cx, cy, rx - 11, ry - 11), br, 1, 'fill-rule="evenodd"') + flat(ell(cx + 2.5, cy + 3, rx - 10, ry - 10) + ell(cx, cy, rx - 11, ry - 11), '#8a5a1c', .55, 'fill-rule="evenodd"') + stroke(ell(cx - 1.5, cy - 2, rx + .5, ry + .5), '#ffe3a0', 3, .8)
      + [0, 45, 90, 135, 180, 225, 270, 315].map(a => { const t = a * Math.PI / 180; return flat(ell(cx + Math.cos(t) * (rx - 4), cy + Math.sin(t) * (ry - 4), 3.4), '#a8701f'); }).join('')
      + stroke(line([[cx - rx * .62, cy - ry * .1], [cx - rx * .5, cy - ry * .46], [cx - rx * .2, cy - ry * .66]]), '#fff', 7, .7)
      + vol(blob([[cx - rx * .62, cy + ry * .84], [cx, cy + ry * 1.0], [cx + rx * .62, cy + ry * .84], [cx + rx * .7, cy + ry * 1.05], [cx, cy + ry * 1.24], [cx - rx * .7, cy + ry * 1.05]]), br, { s: 5, r: 3 }),
  };
}
/** Gorro de lana con orejeras */
export function chullo(x, y, w, h, c = '#e2574c', k2 = '#fff3d6', rot = 0) {
  const W = w / 2, z = []; for (let i = -6; i <= 6; i++) z.push([i * W / 5, (i % 2 ? -h * .34 : -h * .5)]);
  return g(vol(blob([[-W, 4], [-W * .92, -h * .5], [-W * .4, -h * .95], [0, -h * 1.05], [W * .4, -h * .95], [W * .92, -h * .5], [W, 4], [W * 1.0, h * .42], [W * .78, h * .56], [W * .7, 6, .5], [0, -4], [-W * .7, 6, .5], [-W * .78, h * .56], [-W, h * .42]]), c, { s: 8, r: 4, inner: stroke(line(z, .1), k2, 6) + stroke(line([[-W * 1.2, 0], [0, -11], [W * 1.2, 0]]), k2, 9) }) + vol(cloudy(0, -h * 1.12, 13, 12, 9, 5), k2, { s: 4, r: 2, shc: '#a79ccf' }) + [-1, 1].map(s => stroke(line([[s * W * .84, h * .54], [s * W * .9, h * .78], [s * W * .82, h * 1.0]]), k2, 5)).join(''), `translate(${x} ${y}) rotate(${rot})`);
}
export const bufanda = (x, y, w, c = '#e2574c', dir = 1) => vol(limb([[x + dir * w * .3, y + 4], [x + dir * w * .9, y + 16], [x + dir * w * 1.5, y - 2]], [18, 20, 24]), sh(c, .3), { s: 5, r: 3 }) + vol(blob([[x - w * .5, y - 8], [x, y + 2], [x + w * .5, y - 8], [x + w * .54, y + 9], [x, y + 20], [x - w * .54, y + 9]]), c, { s: 6, r: 3 });
export const cuerdaCintura = (x, y, w) => { const d = line([[x - w / 2, y - 3], [x, y + 6], [x + w / 2, y - 3]]); return stroke(d, '#8a5a2c', 11) + stroke(d, '#f2cf86', 7.5) + stroke(ell(x + w * .16, y + 14, 6.5, 9), '#c3cbdf', 4.5); };
