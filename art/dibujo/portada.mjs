import { g, flat, ell, blob, vol, stroke, line, limb, ground } from './core.mjs';
import * as P from './props.mjs';
export { PIN } from './worlds.mjs';
/** Fondo de la portada, 920 x 1040. */
export function fondo(cohete = 0, W = 920, H = 1040) {
  let s = `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f8fa8"/><stop offset=".34" stop-color="#6cc9c6"/><stop offset=".6" stop-color="#ffe6a8"/><stop offset=".74" stop-color="#ffcf96"/></linearGradient><radialGradient id="sun"><stop offset="0" stop-color="#fffbe6"/><stop offset=".55" stop-color="#fff2bd" stop-opacity=".85"/><stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/></radialGradient>`;
  s += `<path d="M0 0H${W}V${H}H0Z" fill="url(#sky)"/>`;
  let rays = ''; for (let i = 0; i < 18; i++) { const a = i * 20 * Math.PI / 180, b = (i * 20 + 9) * Math.PI / 180; rays += `M460 430L${(460 + 1000 * Math.cos(a)).toFixed(0)} ${(430 + 1000 * Math.sin(a)).toFixed(0)}L${(460 + 1000 * Math.cos(b)).toFixed(0)} ${(430 + 1000 * Math.sin(b)).toFixed(0)}Z`; }
  s += flat(rays, '#fffbe0', .13) + flat(ell(460, 430, 330), 'url(#sun)');
  s += P.cloud(92, 330, .9, '#eafaf4') + P.cloud(852, 560, .7, '#fff6dc') + P.cloud(664, 268, .42, '#f6fff9') + P.cloud(236, 292, .4, '#f6fff9');
  s += g(P.pico(1, '#ffffff', '#9fb0e0'), 'translate(792 742) scale(1.02)') + g(P.pico(1, '#fffdf6', '#b8c3ec'), 'translate(640 752) scale(.58)');
  s += flat(blob([[-20, 700, 0], [230, 694], [480, 702], [960, 694, 0], [960, 860, 0], [-20, 860, 0]]), '#3cb9bd') + stroke(line([[-20, 716], [120, 712], [240, 718], [400, 713], [560, 719]]), '#c8f4ea', 5, .8) + stroke(line([[330, 740], [430, 736], [520, 741]]), '#c8f4ea', 5, .6);
  s += flat(blob([[-40, 740, 0], [40, 716], [160, 706], [286, 738], [330, 860, 0], [-40, 860, 0]]), '#f6d08c') + g(P.castillo(), 'translate(120 730) scale(.78)');
  s += flat(blob([[250, 800, 0], [330, 748], [440, 738], [600, 748], [760, 800, 0]]), '#7cc58a') + g(P.tortuga(), 'translate(398 748) scale(.43)');
  s += flat(limb([[668, 700], [716, 610], [768, 478]], [6, 22, 40]), '#fffdf0', .55) + flat(limb([[690, 660], [724, 594], [766, 482]], [3, 10, 20]), '#ffffff', .8);
  if (cohete) s += g(P.cafetera(), 'translate(786 424) rotate(17) scale(.55)');
  s += vol(blob([[-60, 840, 0], [140, 786], [420, 762], [700, 778], [980, 830, 0], [980, 1140, 0], [-60, 1140, 0]]), '#3f9c74', { s: 10, r: 9, lic: '#a6e07c', ro: .9 });
  s += flat(blob([[-60, 960, 0], [200, 920], [520, 934], [980, 900, 0], [980, 1140, 0], [-60, 1140, 0]]), '#2f8468', .75);
  for (const [x, y, k, c] of [[60, 812, .8, '#7ccf7f'], [470, 772, .7, '#7ccf7f'], [880, 822, .9, '#7ccf7f'], [40, 1010, 1.3, '#4fae7c'], [300, 1024, 1.1, '#4fae7c'], [690, 1020, 1.2, '#4fae7c'], [896, 990, 1.3, '#4fae7c']]) s += P.grass(x, y, k, c);
  for (const [x, y, c] of [[24, 930, '#ffd154'], [500, 1016, '#fff3d6'], [884, 1026, '#ff9ab0'], [286, 948, '#fff3d6']]) s += flor(x, y, c);
  return s;
}
export const flor = (x, y, c, k = 1) => g([0, 72, 144, 216, 288].map(a => flat(ell(0, -9, 5, 7), c, 1, `transform="rotate(${a})"`)).join('') + flat(ell(0, 0, 5), '#f08a3c'), `translate(${x} ${y}) scale(${k})`);
// x, y del suelo, escala; de atrás hacia adelante
export const GRUPO = [['ola', 800, 862, .93], ['cielo', 588, 862, .97], ['pomelo', 144, 862, .98], ['aji', 296, 862, .9], ['trigo', 572, 1004, .9], ['nube', 786, 1000, .94], ['boldo', 172, 1004, .92], ['miga', 384, 1014, .95]];
export const sombras = grupo => grupo.map(([n, x, y, k]) => g(ground(n === 'cielo' ? 116 : 96), `translate(${x} ${y}) scale(${k})`)).join('');

/** La portada del sitio va por capas, para que se mueva: cada una es una imagen suelta con su recuadro [x, y, ancho, alto]; 0 = el justo. */
export const CAPAS = {
  nube: [0, () => P.cloud(0, 0, 1, '#f3fffa')],
  montes: [0, () => g(P.pico(1, '#ffffff', '#9fb0e0'), 'translate(792 742) scale(1.02)') + g(P.pico(1, '#fffdf6', '#b8c3ec'), 'translate(640 752) scale(.58)') + flat(limb([[668, 760], [704, 640], [768, 478]], [9, 24, 40]), '#fffdf0', .55) + flat(limb([[694, 740], [718, 620], [766, 482]], [5, 12, 20]), '#ffffff', .8)],
  castillo: [0, () => flat(blob([[-90, 742, 0], [40, 716], [160, 706], [286, 738], [330, 830, 0], [-90, 830, 0]]), '#f6d08c') + g(P.castillo(), 'translate(120 730) scale(.78)')],
  tortuga: [0, () => g(P.tortuga(), 'translate(0 0)')],
  lomaAlta: [[0, 740, 920, 300], () => loma(920, 300) + matas([[60, 812, .8], [470, 772, .7], [880, 822, .9]], '#7ccf7f') + matas([[40, 1010, 1.3], [300, 1024, 1.1], [690, 1020, 1.2], [896, 990, 1.3]], '#4fae7c') + [[24, 930, '#ffd154'], [500, 1016, '#fff3d6'], [884, 1026, '#ff9ab0'], [286, 948, '#fff3d6']].map(f => flor(...f)).join('')],
  lomaAncha: [[0, 0, 2000, 300], () => vol(blob([[-80, 120, 0], [320, 52], [1000, 22], [1640, 46], [2080, 112, 0], [2080, 420, 0], [-80, 420, 0]]), '#3f9c74', { s: 12, r: 10, lic: '#a6e07c', ro: .9 }) + flat(blob([[-80, 236, 0], [420, 196], [1080, 214], [1600, 186], [2080, 206, 0], [2080, 420, 0], [-80, 420, 0]]), '#2f8468', .75)
    + matas([[70, 104, .9], [430, 50, .8], [820, 30, .7], [1290, 36, .8], [1720, 66, .9], [1950, 100, 1]], '#7ccf7f') + matas([[150, 262, 1.2], [560, 276, 1.1], [980, 282, 1.2], [1420, 272, 1.1], [1840, 264, 1.3]], '#4fae7c') + [[250, 180, '#ffd154'], [690, 262, '#fff3d6'], [1130, 270, '#ff9ab0'], [1540, 250, '#fff3d6'], [1770, 170, '#ffd154'], [60, 226, '#ff9ab0']].map(f => flor(...f, 1.1)).join('')],
};
const matas = (l, c) => l.map(([x, y, k]) => P.grass(x, y, k, c)).join('');
const loma = () => vol(blob([[-60, 840, 0], [140, 786], [420, 762], [700, 778], [980, 830, 0], [980, 1140, 0], [-60, 1140, 0]]), '#3f9c74', { s: 10, r: 9, lic: '#a6e07c', ro: .9 }) + flat(blob([[-60, 960, 0], [200, 920], [520, 934], [980, 900, 0], [980, 1140, 0], [-60, 1140, 0]]), '#2f8468', .75);
