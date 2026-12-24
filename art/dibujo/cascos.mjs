import { vol, flat, stroke, g, ell, blob, line, limb, rrect, cloudy, sh, li, uid } from './core.mjs';
import { burbuja, tubo, starPath } from './outfits.mjs';
/** Cabeza de cada personaje dentro del casco: centro, radios y ancho del cuello. */
export const CABEZA = {
  miga: [0, -205, 124, 109, .42], trigo: [0, -184, 96, 98, .62], aji: [0, -218, 100, 108, .44], boldo: [0, -150, 112, 86, .74],
  ola: [9, -238, 96, 84, .5], pomelo: [44, -379, 78, 107, .6], cielo: [0, -318, 90, 84, .66], nube: [0, -148, 136, 124, .5],
};
/** Cascos de la Nave. Todos comparten el vidrio de atrás. */
export const CASCOS = ['burbuja', 'antenas', 'cafetera', 'pecera', 'galaxia'];
export const AROS = { burbuja: '#f08a4b', antenas: '#45d6c4', cafetera: '#cfd6e8', pecera: '#4b8df0', galaxia: '#ffd154' };
export function casco(n, tipo = 'burbuja') {
  const [cx, cy, rx, ry, neck] = CABEZA[n], ring = AROS[tipo];
  const b = n === 'pomelo' ? tubo(-34, -486, 156, 214, ring) : burbuja(cx, cy, rx, ry, { neck, ring });
  const top = cy - ry; let a = '', d = '';
  const clip = uid('gl'), vidrio = n === 'pomelo' ? rrect(-34, -486, 156, 214, 78) : ell(cx, cy, rx, ry);
  if (tipo === 'antenas') for (const k of [-1, 1]) a += vol(limb([[cx + k * rx * .3, top + 8], [cx + k * rx * .42, top - 22], [cx + k * rx * .62, top - 44]], [8, 6, 5]), '#6b4f8c', { s: 2, r: 1.5 }) + vol(starPath(cx + k * rx * .64, top - 52, 19, 9.5), '#ffd154', { s: 4, r: 3 });
  if (tipo === 'cafetera') a += vol(blob([[cx - rx * .58, top + ry * .26, .3], [cx - rx * .3, top - 2], [cx, top - 12], [cx + rx * .3, top - 2], [cx + rx * .58, top + ry * .26, .3], [cx, top + ry * .14]]), '#dfe4f1', { s: 6, r: 4, shc: '#6f74a8' }) + vol(ell(cx, top - 24, 14, 14), '#3c2a52', { s: 4, r: 3 }) + vol(blob([[cx - rx * .5, top + ry * .2, .3], [cx - rx * .86, top + 2, .2], [cx - rx * .7, top + ry * .34, .3]]), '#dfe4f1', { s: 3, r: 2, shc: '#6f74a8' });
  if (tipo === 'pecera') {
    const y = cy - ry * .62;
    d += `<clipPath id="${clip}"><path d="${vidrio}"/></clipPath><g clip-path="url(#${clip})">` + flat(`M${cx - rx - 9} ${y}C${cx - rx * .5} ${y - 9} ${cx - rx * .2} ${y + 8} ${cx} ${y}C${cx + rx * .3} ${y - 8} ${cx + rx * .6} ${y + 7} ${cx + rx + 9} ${y}L${cx + rx + 9} ${cy + ry + 9}L${cx - rx - 9} ${cy + ry + 9}Z`, '#4bb4f0', .13) + stroke(`M${cx - rx - 9} ${y}C${cx - rx * .5} ${y - 9} ${cx - rx * .2} ${y + 8} ${cx} ${y}C${cx + rx * .3} ${y - 8} ${cx + rx * .6} ${y + 7} ${cx + rx + 9} ${y}`, '#e8fbff', 3.4, .9) + '</g>';
    d += g(vol(blob([[-20, -9, .2], [-13, 0], [-20, 10, .2], [-4, 6], [10, 9], [21, 0], [10, -9], [-4, -6]]), '#ff8a3c', { s: 4, r: 3 }) + flat(ell(12, -2, 2.8), '#2b1836'), `translate(${cx + rx * .58} ${cy - ry * .36}) scale(${rx > 90 ? 1.05 : .9})`) + flat(ell(cx + rx * .8, cy - ry * .02, 4.4), '#fff', .7) + flat(ell(cx + rx * .72, cy - ry * .14, 3), '#fff', .7);
  }
  if (tipo === 'galaxia') {
    const gid = uid('gx');
    d += `<linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff8fd0" stop-opacity=".4"/><stop offset=".5" stop-color="#8f7bff" stop-opacity=".12"/><stop offset="1" stop-color="#4bd6ff" stop-opacity=".4"/></linearGradient>` + flat(vidrio, `url(#${gid})`);
    for (const [px, py, r] of [[-.62, -.5, 8], [.55, -.62, 6], [.78, -.1, 9], [-.84, .1, 6], [.1, -.86, 7]]) d += flat(starPath(cx + rx * px, cy + ry * py, r, r * .42), '#fff6c8');
  }
  return { atras: b.back, frente: d + b.front + a };
}
