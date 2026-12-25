// La cocina sobre la tortuga: mesones, puestos, ingredientes, platos y visitas de «Cocina de locos».
import { vol, flat, stroke, g, ell, blob, line, poly, limb, rrect, cloudy, sh, li, uid, eye, INK } from './core.mjs';
import { starPath, gorroChef } from './outfits.mjs';
import { luz, extintor, parche } from './nave.mjs';
import { thread, FRAG } from './props.mjs';
import { DIBUJO } from './medallas.mjs';
import { ANCHO, ALTO, DE, PUESTOS } from '../../shared/cocina/mapa.js';

const CREMA = '#fff1d6', CREMAS = '#b98a86', ROJO = '#e2574c', TEAL = '#45a89a', MAD = '#c98a4b', SOL = '#ffd154', LILA = '#6d5270', PLATA = '#dfe4f1', PLATAS = '#6f74a8';
const pon = (s, x, y, k = 1, r = 0, f = 1) => g(s, `translate(${x} ${y})${r ? ` rotate(${r})` : ''} scale(${k * f} ${k})`);
const grad = (id, stops, x = 0) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x}" y2="${x ? 0 : 1}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`).join('')}</linearGradient>`;
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const recorta = (d, s) => { const i = uid('k'); return `<clipPath id="${i}"><path d="${d}"/></clipPath><g clip-path="url(#${i})">${s}</g>`; };

/* ---------- ingredientes ---------- */
const hojita = (x, y, r, k = 1) => pon(vol(blob([[0, 16, .1], [-13, 2], [-10, -16], [0, -26, .1], [10, -16], [13, 2]]), '#67bf47', { s: 4, r: 3, inner: stroke('M0 14L0 -18', '#3f8a4c', 2.4) }), x, y, k, r);
export const ING = {
  tomate: () => vol(blob([[-32, -30], [-26, -52], [0, -56], [26, -52], [32, -30], [22, -6], [0, 0], [-22, -6]]), '#f0412f', { s: 11, r: 6 }) + flat(ell(-13, -40, 8, 5, -30), '#fff', .55) + vol(poly([...Array(10)].map((_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? 7 : 21; return [Math.cos(a) * q, -54 + Math.sin(a) * q * .5]; })), '#4f9e4a', { s: 2, r: 2 }) + stroke(line([[0, -54], [3, -66]]), '#3f7d3c', 5),
  zapallo: () => vol(ell(-22, -28, 21, 27), '#e8842a', { s: 7, r: 4 }) + vol(ell(22, -28, 21, 27), '#e8842a', { s: 7, r: 4 }) + vol(ell(0, -28, 20, 30), '#f79a3c', { s: 8, r: 5 }) + stroke(line([[0, -56], [-3, -66], [5, -73]]), '#4f7d3c', 8) + hojita(17, -62, 74, .62),
  lechuga: () => vol(cloudy(0, -28, 38, 30, 9, 10), '#5fb84a', { s: 9, r: 5 }) + vol(cloudy(2, -27, 27, 22, 8, 8), '#8edb62', { s: 6, r: 4 }) + vol(cloudy(3, -26, 14, 13, 7, 5), '#c9f59a', { s: 4, r: 3 }) + stroke(line([[-26, -18], [-12, -10], [3, -8]]), '#3f8a4c', 3, .5),
  cebolla: () => vol(blob([[0, -72, .2], [-8, -58], [-30, -38], [-31, -18], [-14, -1], [14, -1], [31, -18], [30, -38], [8, -58]]), '#c98ad0', { s: 10, r: 6, inner: [-16, 0, 16].map(x => stroke(line([[x * .2, -64], [x * 1.35, -32], [x * .6, 0]]), '#9a5aa8', 3, .6)).join('') }) + stroke(line([[-8, -1], [-10, 5]]), '#8a6d86', 3) + stroke(line([[4, 0], [6, 6]]), '#8a6d86', 3),
  masa: () => vol(blob([[-38, -12], [-30, -32], [-8, -40], [16, -38], [34, -26], [38, -10], [22, 0], [-24, 0]]), '#f6e0b4', { s: 9, r: 5, shc: '#c79a78' }) + flat(ell(-10, -26, 9, 5, -14), '#fffaf0', .8) + flat(ell(14, -18, 3), '#e0bd86') + flat(ell(4, -11, 2.4), '#e0bd86'),
};
const cubo = (x, y, c, r = 0, w = 15) => pon(vol(rrect(-w / 2, -w / 2, w, w, 4), c, { s: 4, r: 2 }), x, y, 1, r);
export const PICADO = {
  tomate: () => [[-24, -10, -16], [22, -10, 14], [-3, -14, 4]].map(([x, y, r]) => pon(vol(ell(0, 0, 18, 13), '#f0503f', { s: 4, r: 2 }) + flat(ell(0, 0, 13, 8.5), '#ff8a6b') + [-6, 0, 6].map(k => flat(ell(k, k ? 2 : -3, 2.6, 2), '#fff3b0')).join(''), x, y, 1, r)).join(''),
  zapallo: () => [[-24, -8, -12], [-4, -9, 14], [18, -8, -6], [-13, -21, 20], [8, -22, -16]].map(([x, y, r]) => cubo(x, y, '#f7953a', r, 18)).join(''),
  lechuga: () => [[-22, -8, -30], [-2, -7, 14], [20, -8, 40], [-11, -19, 24], [11, -20, -22]].map(([x, y, r], i) => pon(vol(cloudy(0, 0, 14, 8, 6, 5), i % 2 ? '#a9ea78' : '#6cc24f', { s: 3, r: 2 }), x, y, 1, r)).join(''),
  cebolla: () => [[-20, -9, 0], [18, -9, 0], [0, -17, 0]].map(([x, y]) => pon(vol(ell(0, 0, 17, 11), '#e6b8ea', { s: 3, r: 2, shc: '#a86ab4' }) + stroke(ell(0, 0, 10.5, 6.5), '#b878c4', 3) + stroke(ell(0, 0, 4.5, 2.6), '#b878c4', 2.4), x, y)).join(''),
};
/* ---------- platos ---------- */
const loza = (c = '#fffaf2') => vol(ell(0, -8, 46, 17), c, { s: 6, r: 3, shc: '#9d93c4' }) + stroke(ell(0, -9, 33, 10.5), '#e2574c', 3, .75) + flat(ell(0, -9, 29, 9), '#f3ead9');
const hondo = brew => vol('M-42 -26C-40 -6 -24 3 0 3C24 3 40 -6 42 -26Z', '#fffaf2', { s: 8, r: 4, shc: '#9d93c4', inner: flat('M-50 -17L50 -17L50 -10L-50 -10Z', '#45a89a') }) + vol(ell(0, -26, 43, 13), '#fffaf2', { s: 3, r: 2, shc: '#9d93c4' }) + flat(ell(0, -26, 35, 9.5), brew) + flat(ell(-9, -27, 12, 3.4), li(brew, 1.4), .8);
export const PLATO = {
  plato: () => loza(),
  lechuga: () => loza() + pon(PICADO.lechuga(), 0, -7, .84), tomate: () => loza() + pon(PICADO.tomate(), 0, -7, .8),
  sopa: () => hondo('#ee4b32') + hojita(9, -31, 58, .46) + flat(ell(-16, -25, 3.6, 2.2), '#fff3d6'),
  crema: () => hondo('#f9a53a') + stroke(line([[-17, -26], [-6, -30], [6, -24], [17, -28]]), '#fff6e0', 4) + [[-4, -23], [9, -30], [20, -23]].map(([x, y]) => flat(ell(x, y, 2.6, 1.8), '#4f7d3c')).join(''),
  guiso: () => hondo('#c4602c') + cubo(-15, -30, '#f7953a', 12, 12) + cubo(13, -29, '#f0503f', -14, 12) + cubo(-1, -33, '#f7b45a', 30, 11) + hojita(24, -29, 74, .3),
  ensalada: () => loza() + vol(cloudy(-2, -21, 32, 15, 9, 7), '#6cc24f', { s: 6, r: 4 }) + vol(cloudy(3, -27, 19, 9, 7, 5), '#a9ea78', { s: 4, r: 3 }) + pon(PICADO.tomate(), 3, -18, .5),
  empanada: () => loza() + vol('M-37 -10C-37 -38 -17 -49 0 -49C19 -49 37 -38 37 -10C18 -4 -18 -4 -37 -10Z', '#e9a94e', { s: 9, r: 5, shc: '#a8602f' }) + [-29, -17, -5, 7, 19, 30].map((x, i) => vol(ell(x, -9 + (i === 0 || i === 5 ? -1 : 1), 7, 5.5), '#d58f38', { s: 2, r: 2 })).join('') + flat(ell(-10, -36, 9, 4, -20), '#ffe3a4', .8),
  pizza: () => loza() + vol(ell(0, -17, 41, 16), '#dd9a48', { s: 6, r: 4, shc: '#a8602f' }) + flat(ell(0, -19, 33, 11.5), '#f0503f') + flat(blob([[-26, -20], [-12, -28], [8, -27], [25, -20], [10, -11], [-14, -12]]), '#ffdf8a') + [[-13, -20], [8, -23], [13, -15], [-2, -14]].map(([x, y]) => flat(ell(x, y, 5.5, 3.4), '#e8382f')).join('') + hojita(-1, -22, 60, .3),
};
const mancha = () => flat(ell(-8, -10, 11, 3.6, -8), '#b0703a', .8) + flat(ell(12, -7, 7, 2.6), '#d8642f', .8) + flat(ell(2, -13, 4, 1.8), '#5f8a3c', .8);
const pila = (n, sucia) => Array.from({ length: n }, (_, i) => pon(loza() + (sucia ? mancha() : ''), i % 2 ? 3 : -2, -i * 10)).join('');

/* ---------- fogones ---------- */
/** Olla con lo que tenga adentro. */
export const olla = (brew = null, { c = ROJO, quema = 0 } = {}) => stroke(line([[-54, -44], [-72, -42], [-70, -24], [-52, -24]]), sh(c, .8), 9) + stroke(line([[54, -44], [72, -42], [70, -24], [52, -24]]), sh(c, .8), 9) + vol(blob([[-56, -58, .3], [56, -58, .3], [54, -10], [42, 0], [-42, 0], [-54, -10]]), c, { s: 10, r: 5, inner: flat('M-70 -34L70 -34L70 -25L-70 -25Z', '#fff1d6', .9) }) + vol(ell(0, -58, 59, 15), li(c, .6), { s: 3, r: 2 }) + flat(ell(0, -57, 49, 11), brew ? sh(brew, .4) : '#5a2436') + (brew ? flat(ell(0, -55, 46, 9), brew) + [[-20, -57, 9, 3.6], [15, -54, 12, 4], [31, -58, 5, 2.4], [-3, -60, 6, 2.6]].map(([x, y, a, b]) => flat(ell(x, y, a, b), li(brew, 1.2))).join('') : '') + (quema ? [[-18, -56, 10], [16, -58, 12], [2, -52, 8]].map(([x, y, r]) => flat(ell(x, y, r, r * .5), '#2b1836', .8)).join('') : '');
export const BREW = { vacia: null, tomate: '#e85a3c', zapallo: '#f0a04a', sopa: '#f0503f', crema: '#f9a53a', guiso: '#cf6a30' };
export const granolla = () => luz(0, -110, 330, '#ffc56b', .5) + stroke(line([[-160, -150], [-212, -146], [-208, -92], [-156, -88]]), sh(ROJO, .8), 24) + stroke(line([[160, -150], [212, -146], [208, -92], [156, -88]]), sh(ROJO, .8), 24) + vol(blob([[-168, -190, .3], [168, -190, .3], [162, -40], [124, 0], [-124, 0], [-162, -40]]), ROJO, { s: 28, r: 11, inner: flat('M-220 -120L220 -120L220 -92L-220 -92Z', CREMA) }) + vol(ell(0, -190, 176, 46), li(ROJO, .7), { s: 8, r: 5 }) + flat(ell(0, -186, 150, 34), '#c4382a') + flat(ell(0, -181, 144, 29), '#ff7a3c') + [[-70, -186, 28, 9], [40, -176, 36, 10], [92, -190, 16, 6], [-16, -194, 18, 6]].map(([x, y, a, b]) => flat(ell(x, y, a, b), '#ffb062')).join('') + hojita(-34, -186, 70, 1) + hojita(66, -184, 40, .8) + flat(starPath(0, -46, 24, 11), SOL);

/* ---------- visitas y cosas que ruedan ---------- */
/** Gaviota ladrona. 0/1 vuela, 2 picotea, 3 se asusta. */
export const gaviota = pose => {
  const b = '#f6f8ff', s2 = '#8f9ac8', ala = (up, f) => pon(vol(blob([[0, 0, .3], [26, up ? -34 : 12], [66, up ? -62 : 30, .2], [54, up ? -28 : 40], [20, up ? 2 : 26]]), '#b9c4e6', { s: 6, r: 4 }) + flat(blob([[50, up ? -48 : 26, .2], [66, up ? -62 : 30, .2], [56, up ? -34 : 38, .2]]), '#3c3560'), 0, 0, 1, 0, f);
  if (pose === 2) return stroke('M-6 -8L-8 0M8 -8L8 0', '#ff9a3c', 5) + vol(blob([[-40, -30, .2], [-20, -42], [8, -44], [28, -36], [32, -20], [16, -6], [-14, -8]]), b, { s: 8, r: 5, shc: s2 }) + vol(blob([[-48, -26, .1], [-18, -40], [10, -32], [-6, -18]]), '#b9c4e6', { s: 4, r: 3 }) + vol(ell(32, -46, 17, 16), b, { s: 5, r: 3, shc: s2 }) + flat(ell(37, -49, 4, 5), INK) + vol(poly([[44, -46], [66, -30], [44, -38]]), '#ffb03a', { s: 3, r: 2 });
  const y = -46; let s = pon(ala(pose !== 1, -1), -8, y - 4) ;
  s += vol(blob([[-36, y + 6, .2], [-14, y - 14], [12, y - 14], [26, y], [16, y + 18], [-10, y + 18]]), b, { s: 8, r: 5, shc: s2 }) + pon(ala(pose !== 1, 1), 2, y - 4, .92) + vol(ell(28, y - 16, 17, 16), b, { s: 5, r: 3, shc: s2 });
  s += pose === 3 ? eye(32, y - 20, 8, { mood: 'scared' }) + vol(poly([[41, y - 20], [62, y - 26], [44, y - 13]]), '#ffb03a', { s: 2, r: 2 }) + vol(poly([[42, y - 12], [58, y - 4], [40, y - 6]]), '#ff9a3c', { s: 2, r: 2 }) : flat(ell(33, y - 20, 4, 5), INK) + stroke(line([[26, y - 29], [38, y - 27]]), INK, 3.4) + vol(poly([[42, y - 18], [66, y - 12], [42, y - 7]]), '#ffb03a', { s: 3, r: 2 });
  return s;
};
export const rodante = () => vol(ell(0, 0, 46, 43), '#e8842a', { s: 13, r: 7, inner: stroke(ell(0, 0, 25, 43), '#b85a18', 5, .6) + stroke('M0 -50L0 50', '#b85a18', 5, .6) }) + stroke(line([[0, -40], [-4, -54], [7, -62]]), '#4f7d3c', 11) + hojita(20, -48, 70, .8) + flat(ell(-18, -20, 10, 6, -30), '#fff', .45);
/** Vecinos que esperan en la ventana. */
export const VECINOS = [
  () => vol(blob([[-40, 0, .3], [-42, -44], [-30, -78], [0, -90], [30, -78], [42, -44], [40, 0, .3]]), '#8a78c8', { s: 11, r: 5 }) + [-1, 1].map(k => vol(poly([[k * 32, -72], [k * 40, -104], [k * 12, -84]]), '#8a78c8', { s: 4, r: 3 }) + vol(ell(k * 17, -52, 19, 20), '#fff3df', { s: 4, r: 2, shc: '#a79ccf' }) + flat(ell(k * 15, -51, 9, 11), INK) + flat(ell(k * 15 - 3, -56, 3.4), '#fff')).join('') + vol(poly([[-8, -42], [8, -42], [0, -26]]), '#ffb03a', { s: 3, r: 2 }) + stroke(line([[-20, -14], [-12, -8], [-4, -14], [4, -8], [12, -14], [20, -8]]), '#6a58a8', 4, .7),
  () => vol(cloudy(0, -46, 46, 42, 13, 9), '#fff6ea', { s: 12, r: 5, shc: '#a79ccf' }) + vol(blob([[-24, -50], [-18, -74], [0, -78], [18, -74], [24, -50], [14, -22], [0, -14], [-14, -22]]), '#6b5068', { s: 7, r: 4 }) + [-1, 1].map(k => vol(blob([[k * 22, -66], [k * 50, -72], [k * 52, -56], [k * 28, -52]]), '#6b5068', { s: 4, r: 3 }) + flat(ell(k * 10, -54, 6, 7.5), '#fff') + flat(ell(k * 9, -53, 3.8, 5.4), INK)).join('') + stroke(line([[-7, -30], [0, -26], [7, -30]]), '#ffd9c8', 4),
  () => vol(blob([[-46, 0, .3], [-44, -38], [-24, -62], [0, -68], [24, -62], [44, -38], [46, 0, .3]]), '#6fc06a', { s: 11, r: 5 }) + [-1, 1].map(k => vol(ell(k * 22, -68, 17, 17), '#6fc06a', { s: 5, r: 3 }) + flat(ell(k * 22, -69, 11, 12), '#fff8e0') + flat(ell(k * 20, -68, 6, 8), INK)).join('') + stroke(line([[-26, -34], [0, -22], [26, -34]]), '#2f6b3c', 5) + flat(ell(-33, -34, 8, 5), '#ffb29a', .8) + flat(ell(33, -34, 8, 5), '#ffb29a', .8),
];
export const FRAG_C = [[-46, -18, .3], [-14, -44, .4], [4, -24, .2], [40, -34, .3], [28, 2, .2], [44, 30, .3], [6, 28, .2], [-18, 46, .3], [-20, 10, .2]];
export const fragmentoC = () => luz(0, 0, 120, '#ffc2c8', .8) + vol(blob(FRAG_C), FRAG[1], { s: 11, r: 6 }) + stroke(blob(FRAG_C), '#fffbe8', 5) + flat(ell(-10, -22, 11, 6, -28), '#fff', .6);

/* ---------- tesoros ---------- */
export const TESOROS_C = {
  cuchara: () => pon(vol(limb([[0, 40], [0, 6], [0, -10]], [10, 8, 9]), MAD, { s: 3, r: 2 }) + vol(ell(0, -26, 18, 22), '#dba05c', { s: 6, r: 4 }) + flat(ell(-1, -26, 11, 15), '#b06f38', .7) + stroke(line([[-5, -20], [0, -16], [5, -20]]), '#fff1d6', 3) + flat(ell(-5, -30, 2.4), '#fff1d6') + flat(ell(5, -30, 2.4), '#fff1d6'), 0, 0, 1, 26),
  pocillo: () => stroke(ell(28, -4, 13, 14), sh('#45d6c4', .7), 8) + vol('M-32 -22L28 -22C28 10 18 26 -2 26C-22 26 -32 10 -32 -22Z', '#45d6c4', { s: 9, r: 5 }) + vol(ell(-2, -22, 30, 8), '#c9fff4', { s: 2, r: 2 }) + flat(ell(-2, -21, 24, 5.4), '#5a2f1c') + flat(starPath(-2, 4, 11, 5), SOL) + stroke(line([[-12, -36], [-7, -44], [-13, -52]]), '#fff', 4, .8) + stroke(line([[6, -36], [11, -44], [5, -52]]), '#fff', 4, .8),
  batidor: () => pon([-13, 0, 13].map(x => stroke(blob([[0, 6, .2], [x * 1.5 - 4, -20], [0, -46, .3], [x * 1.5 + 4, -20]]), '#cfd6e8', 5)).join('') + vol(rrect(-9, 4, 18, 38, 8), '#8467cf', { s: 4, r: 3 }) + flat(poly([[-6, -36], [8, -22], [1, -20], [8, -4], [-8, -18], [-1, -20]]), SOL), 0, 2, 1, 30),
  receta: () => pon(vol(rrect(-30, -36, 60, 72, 5), '#fff6dc', { s: 5, r: 3, shc: '#c7a98a' }) + [-20, -9, 2].map((y, i) => stroke(`M-20 ${y}L${[18, 10, 20][i]} ${y}`, '#a88a9a', 4)).join('') + flat(ell(12, 22, 11, 9, -14), '#e2574c', .75) + stroke(line([[-20, 16], [-12, 22], [-4, 14]]), '#a88a9a', 4), 0, 0, 1, -9),
  campanita: () => vol('M-32 16C-32 -14 -18 -28 0 -28C18 -28 32 -14 32 16Z', SOL, { s: 10, r: 6, shc: '#c57f1d' }) + vol(rrect(-38, 14, 76, 12, 6), '#8a5a3c', { s: 4, r: 3 }) + vol(ell(0, -34, 8, 7), '#ff7a3c', { s: 3, r: 2 }) + flat(ell(-13, -8, 5, 10, 24), '#fffbe0', .85),
};

/* ---------- globos: qué falta en cada puesto ---------- */
const globo = (inner, c = '#fff8ec') => vol(blob([[-36, -78, .7], [36, -78, .7], [42, -44, .8], [34, -14, .6], [12, -10, .2], [0, 4, .1], [-12, -10, .2], [-34, -14, .6], [-42, -44, .8]]), c, { s: 5, r: 3, shc: '#cbb7d8' }) + inner;
const cuchillo = () => vol(rrect(-6, 4, 12, 32, 6), LILA, { s: 3, r: 2 }) + vol(blob([[-7, 6, .2], [-9, -30], [-4, -48, .2], [10, -26], [9, 6, .2]]), PLATA, { s: 4, r: 3, shc: PLATAS });
export const GLOBOS_C = {
  c_plato: () => globo(pon(PLATO.plato(), 0, -36, .66)), c_pica: () => globo(pon(cuchillo(), 0, -42, .72, 30)), c_ext: () => globo(pon(extintor(.78), -5, -15), '#ffe3dc'),
  c_agua: () => globo(flat(blob([[0, -70, .15], [16, -44], [10, -28], [-10, -28], [-16, -44]]), '#4b9df0') + flat(ell(-5, -40, 4, 6), '#fff', .8)),
  c_mano: () => globo(g(DIBUJO.corazon('#fff8ec').replaceAll('#fffaf0', '#ff5f6d'), 'translate(0 -44) scale(.6)')), c_fuera: () => globo(pon(gaviota(3), -6, -22, .58), '#ff9a8a'),
  c_ojo: () => globo(flat(rrect(-6, -70, 12, 28, 6), '#e2473c') + flat(ell(0, -31, 7), '#e2473c'), '#ffe9b0'), c_sale: () => globo(flat(poly([[-22, -52], [2, -52], [2, -66], [26, -44], [2, -22], [2, -36], [-22, -36]]), '#3f9c74')),
};
export { cuchillo };
/** Cartelito que cuelga del hilo con el plato pedido. */
export const comanda = () => vol(rrect(-34, 0, 68, 78, 7), '#fffaf0', { s: 6, r: 3, shc: '#b9a3c9' }) + vol(rrect(-6, -11, 12, 22, 4), ROJO, { s: 2, r: 2 });

/* ---------- gorros ---------- */
/** Dónde va el gorro de cada uno: x, y, tamaño, giro. */
export const GORRO = { miga: [2, -238, 1.2, -5], trigo: [0, -208, 1.16, 6], aji: [4, -262, 1.0, -7], boldo: [2, -196, .5, 7], ola: [8, -262, 1.02, 7], pomelo: [14, -432, 1.06, -8], cielo: [0, -362, 1.0, 6], nube: [0, -198, 1.2, -6], lata: [0, -146, .8, 6] };
export const gorro = n => gorroChef(...GORRO[n]);

/* ---------- la cocina quieta ---------- */
const tope = (x, y, w, h, alto = 44, c = TEAL, puertas = 0) => { // mesón visto desde arriba y de frente
  let s = vol(rrect(x, y + h - 14, w, alto + 14, 10), c, { s: 9, r: 4, inner: Array.from({ length: puertas }, (_, i) => { const a = w / puertas; return flat(rrect(x + i * a + 9, y + h + 6, a - 18, alto - 14, 7), sh(c, .5)) + flat(ell(x + i * a + a / 2, y + h + 14, 5), SOL); }).join('') });
  return s + vol(rrect(x - 8, y, w + 16, h, 14), CREMA, { s: 7, r: 4, shc: CREMAS });
};
const tablaPicar = (x, y) => vol(rrect(x - 44, y - 26, 88, 50, 10), MAD, { s: 5, r: 3, inner: [-12, 2, 14].map(k => stroke(`M${x - 38} ${y + k}L${x + 38} ${y + k - 2}`, '#a86a34', 2.4, .5)).join('') }) + flat(ell(x + 34, y - 1, 4.6, 6), '#8a4f2a');
const manteles = (x, y) => vol(rrect(x - 38, y - 22, 76, 42, 6), '#ffd9c0', { s: 3, r: 2, shc: '#cf9a90', inner: [0, 1, 2, 3].map(i => flat(rrect(x - 38 + i * 20, y - 22, 10, 42, 0), '#ff9f8a', .55)).join('') + flat(rrect(x - 38, y - 7, 76, 9, 0), '#ff9f8a', .55) });
const planta = (x, y, k = 1) => pon([[-24, -58, -34], [-9, -76, -12], [9, -74, 12], [26, -54, 34]].map(([a, b, r]) => stroke(line([[0, -24], [a, b]]), '#3f8a4c', 4) + hojita(a, b, r, .9)).join('') + vol(blob([[-22, -30, .2], [22, -30, .2], [16, 0, .3], [-16, 0, .3]]), ROJO, { s: 6, r: 3 }), x, y, k);
export function cocina() {
  const R = rnd(71); let s = '';
  // caparazón
  const cap = 'M-10 1330C20 1160 180 1110 600 1110C1020 1110 1150 1160 1180 1330C1100 1392 60 1392 -10 1330Z';
  s += vol(cap, '#b9794b', { s: 34, r: 12, inner: [[60, 1290, 86], [226, 1262, 96], [410, 1284, 92], [600, 1266, 98], [790, 1284, 92], [974, 1262, 96], [1120, 1290, 80]].map(([x, y, r]) => { const d = poly([0, 1, 2, 3, 4, 5].map(i => [x + r * Math.cos(i * Math.PI / 3 + .1), y + r * .62 * Math.sin(i * Math.PI / 3 + .1)])); return flat(d, li('#b9794b', 1), .55) + stroke(d, sh('#b9794b', .9), 5, .5); }).join('') }) + vol('M-16 1334C80 1384 1090 1384 1186 1334C1192 1352 1180 1368 1160 1374C900 1408 270 1408 12 1374C-10 1368 -22 1352 -16 1334Z', sh('#b9794b', .8), { s: 9, r: 5 });
  // tarima
  s += vol(rrect(36, 1160, 1128, 58, 16), '#8a5a3c', { s: 12, r: 6 }) + Array.from({ length: 13 }, (_, i) => stroke(`M${96 + i * 84} 1168L${96 + i * 84} 1212`, '#5f3a28', 4)).join('');
  // muro del fondo y postes
  s += vol(rrect(66, 196, 1068, 320, 14), '#ffe2b4', { s: 10, r: 5, shc: '#d8967a' });
  s += recorta(rrect(84, 206, 1032, 300, 6), Array.from({ length: 26 }, (_, i) => Array.from({ length: 8 }, (_, j) => (i + j) % 2 ? flat(rrect(84 + i * 41, 206 + j * 41, 38, 38, 6), '#ffd294') : flat(rrect(86 + i * 41, 208 + j * 41, 12, 5, 2), '#fff6e0', .8)).join('')).join(''));
  // ventana de entrega: la calle se ve detrás
  const vx = DE.ventana[0].x;
  s += vol(rrect(vx - 96, 226, 192, 206, 16), MAD, { s: 9, r: 5 });
  // campana y chimenea sobre las ollas
  const id = uid('m'); s += grad(id, [[0, '#ffffff', .0], [1, '#ffcf8a', .5]]);
  s += vol(poly([[206, 392], [244, 280], [416, 280], [454, 392]]), PLATA, { s: 14, r: 6, shc: PLATAS, inner: flat(poly([[290, 392], [304, 280], [340, 280], [334, 392]]), '#fff', .6) }) + vol(rrect(196, 384, 268, 24, 9), '#e88a4c', { s: 6, r: 4 }) + vol(rrect(292, 120, 76, 166, 10), PLATA, { s: 9, r: 5, shc: PLATAS }) + vol(rrect(280, 108, 100, 24, 9), '#e88a4c', { s: 5, r: 3 });
  // horno de barro
  const hx = DE.horno[0].x;
  s += vol(blob([[hx - 84, 470, .2], [hx - 88, 380], [hx - 60, 306], [hx, 276], [hx + 60, 306], [hx + 88, 380], [hx + 84, 470, .2]]), '#d9724a', { s: 18, r: 8, inner: [[-60, 340], [-20, 304], [42, 316], [66, 372], [-70, 400], [10, 300]].map(([a, b]) => stroke(line([[hx + a - 14, b], [hx + a + 14, b - 2]]), '#a8482c', 4, .5)).join('') }) + vol(blob([[hx - 60, 452, .2], [hx - 58, 396], [hx, 350], [hx + 58, 396], [hx + 60, 452, .2]]), '#ffc08d', { s: 7, r: 5 }) + flat(blob([[hx - 46, 450, .2], [hx - 44, 402], [hx, 366], [hx + 44, 402], [hx + 46, 450, .2]]), '#2a0f16');
  // repisa, utensilios y extintor
  const ex = DE.extintor[0].x; s += vol(rrect(ex - 40, 300, 80, 12, 5), MAD, { s: 3, r: 2 }) + [[ex - 24, '#e2574c'], [ex, '#8edb62'], [ex + 24, '#f9a53a']].map(([x, c]) => vol(rrect(x - 10, 268, 20, 32, 6), '#e3f5f8', { s: 3, r: 2, inner: flat(rrect(x - 10, 280, 20, 20, 0), c) }) + vol(rrect(x - 8, 261, 16, 9, 3), '#8a5a3c', { s: 2, r: 1 })).join('');
  s += vol(rrect(ex - 34, 340, 68, 92, 10), '#fff1d6', { s: 5, r: 3, shc: CREMAS }) + stroke(rrect(ex - 26, 348, 52, 76, 6), ROJO, 4, .8);
  const rx = DE.retorno[0].x; s += stroke(`M${rx - 34} 256L${rx + 110} 256`, LILA, 8) + [[rx - 12, 'c'], [rx + 26, 's'], [rx + 78, 'a']].map(([x, t]) => g(stroke('M0 0L0 14', LILA, 4) + (t === 's' ? vol(rrect(-5, 10, 10, 44, 5), LILA, { s: 2, r: 1 }) + vol(ell(0, 78, 28, 28), '#5b4a78', { s: 6, r: 4 }) + flat(ell(0, 78, 18), '#2b1836', .3) : t === 'a' ? [20, 40, 60].map((y, i) => vol(ell(i % 2 ? 7 : -5, y, 13, 14), '#fff6ea', { s: 4, r: 2, shc: '#a79ccf' })).join('') : vol(rrect(-4, 10, 8, 52, 4), MAD, { s: 2, r: 1 }) + vol(ell(0, 72, 14, 17), MAD, { s: 4, r: 2 })), `translate(${x} 256)`)).join('');
  s += planta(122, 430, .9);
  // piso de madera
  s += flat(rrect(60, 488, 1080, 690, 0), '#d99a5c');
  s += recorta(rrect(60, 488, 1080, 690, 0), Array.from({ length: 12 }, (_, j) => { const y = 488 + j * 58, o = (j % 3) * 90; let q = flat(rrect(60, y, 1080, 56, 0), ['#e2a768', '#dca061', '#e6ad6f'][j % 3]) + flat(rrect(60, y + 54, 1080, 4, 0), '#a8683c', .75) + flat(rrect(60, y, 1080, 4, 0), '#f6c98e', .7); for (let x = 60 - o; x < 1140; x += 270) q += flat(rrect(x, y, 4, 56, 0), '#a8683c', .75) + flat(ell(x + 14, y + 14, 3), '#a8683c', .7) + flat(ell(x + 14, y + 42, 3), '#a8683c', .7) + flat(ell(x - 10, y + 14, 3), '#a8683c', .7); for (let k = 0; k < 4; k++) { const x = 80 + R() * 1000; q += stroke(line([[x, y + 20 + R() * 20], [x + 50, y + 18 + R() * 20], [x + 110, y + 22 + R() * 18]]), '#b87a48', 2.6, .4); } return q; }).join(''));
  const pis = uid('p'); s += grad(pis, [[0, '#5a2a3c', .42], [.14, '#5a2a3c', 0]]) + flat(rrect(60, 488, 1080, 690, 0), `url(#${pis})`);
  // alfombra redonda bajo el mesón
  s += flat(ell(600, 800, 372, 176), '#c0503f', .9) + flat(ell(600, 800, 350, 162), '#e8735a') + stroke(ell(600, 800, 322, 146), '#ffe2b4', 7, .85) + stroke(ell(600, 800, 336, 154), '#c0503f', 4, .6);
  // línea de atrás
  s += tope(80, 428, 1040, 66, 34, TEAL, 8);
  for (const o of DE.olla) s += vol(rrect(o.x - 58, 436, 116, 50, 12), '#4a3a58', { s: 5, r: 3 }) + stroke(ell(o.x, 460, 42, 15), '#7a6a8c', 5) + stroke(ell(o.x, 460, 25, 9), '#7a6a8c', 4);
  s += flat(ell(hx, 462, 58, 17), '#5a3040', .35);
  s += vol(rrect(vx - 80, 432, 160, 54, 10), '#ffd98a', { s: 5, r: 3 }) + flat(poly([[vx - 26, 470], [vx, 446], [vx + 26, 470]]), '#fff6e0', .85);
  s += vol(rrect(rx - 56, 434, 112, 50, 10), '#8fd6e6', { s: 5, r: 3 }) + flat(rrect(rx - 44, 442, 88, 34, 7), '#4f9fb8', .7);
  // costado izquierdo: agua y platos
  s += vol(rrect(76, 584, 104, 468, 14), TEAL, { s: 10, r: 5 }) + vol(rrect(66, 566, 116, 446, 16), CREMA, { s: 8, r: 5, shc: CREMAS }) + flat(rrect(86, 1016, 84, 28, 6), sh(TEAL, .5)) + flat(ell(128, 1024, 5), SOL);
  const fy = DE.fregadero[0].y; s += vol(rrect(82, fy - 46, 88, 92, 14), PLATA, { s: 6, r: 4, shc: PLATAS }) + flat(rrect(92, fy - 36, 68, 72, 10), '#5fc3e0') + flat(rrect(92, fy - 36, 68, 14, 7), '#2f86a8', .5) + stroke(line([[76, fy - 12], [82, fy - 40], [106, fy - 40], [110, fy - 20]]), PLATAS, 11) + stroke(line([[76, fy - 14], [82, fy - 42], [106, fy - 42], [109, fy - 24]]), '#eef1fa', 5);
  const py = DE.platos[0].y; s += vol(rrect(82, py - 40, 88, 78, 12), MAD, { s: 5, r: 3 }) + flat(rrect(92, py - 30, 68, 58, 8), '#8a4f2a', .6);
  s += manteles(130, 946);
  // costado derecho: basura y mesones
  s += vol(rrect(1020, 744, 104, 308, 14), TEAL, { s: 10, r: 5 }) + vol(rrect(1018, 724, 116, 290, 16), CREMA, { s: 8, r: 5, shc: CREMAS }) + flat(rrect(1030, 1018, 84, 26, 6), sh(TEAL, .5)) + flat(ell(1072, 1026, 5), SOL) + manteles(1070, 790) + manteles(1070, 940);
  const by = DE.basura[0].y; s += vol('M1026 606L1114 606L1104 700C1090 708 1050 708 1036 700Z', '#7a8fb8', { s: 10, r: 5, inner: [1050, 1070, 1090].map(x => stroke(`M${x} 620L${x} 710`, '#5a6d98', 5, .7)).join('') }) + vol(ell(1070, by - 24, 50, 19), '#a8b8d8', { s: 5, r: 3 }) + flat(ell(1070, by - 23, 38, 12), '#2a2440');
  // cajones de la feria
  for (const c of DE.caja) { const x = c.x, y = c.y; s += vol(rrect(x - 74, y - 34, 148, 92, 9), MAD, { s: 9, r: 5 }) + flat(rrect(x - 64, y - 27, 128, 34, 6), '#5a2f24') + recorta(rrect(x - 66, y - 90, 132, 97, 6), [[-40, -4, .74], [2, -8, .78], [42, -4, .74], [-20, 10, .78], [24, 10, .78]].map(([a, b, k], i) => pon(ING[c.ing](), x + a, y + b, k, (i * 37) % 24 - 12)).join('')) + vol(rrect(x - 78, y + 8, 156, 22, 6), '#dba05c', { s: 5, r: 3 }) + vol(rrect(x - 78, y + 34, 156, 22, 6), '#dba05c', { s: 5, r: 3 }) + [-68, 68].map(a => flat(ell(x + a, y + 19, 3), '#8a4f2a') + flat(ell(x + a, y + 45, 3), '#8a4f2a')).join('') + pon(vol(rrect(-34, -15, 68, 30, 7), '#fffaf0', { s: 3, r: 2, shc: '#b9a3c9' }) + pon(ING[c.ing](), 0, 12, .38), x, y + 32); }
  s += planta(110, 1150, .92) + planta(1092, 1150, .92);
  // postes y toldo
  for (const x of [58, 1118]) s += vol(rrect(x, 150, 26, 370, 8), CREMA, { s: 6, r: 4, shc: CREMAS });
  return s;
}
/** Hueco por donde se asoman los vecinos y se ve el paisaje. */
export const huecoC = () => flat(rrect(DE.ventana[0].x - 80, 242, 160, 184, 8), '#fff');
/** Va por delante de los vecinos: repisa de la ventana, toldo y luces. */
export function frenteC() {
  const vx = DE.ventana[0].x; let s = '';
  s += vol(rrect(vx - 104, 414, 208, 26, 9), '#dba05c', { s: 6, r: 4 });
  s += vol(blob([[24, 196, .2], [66, 84, .3], [1134, 84, .3], [1176, 196, .2]]), ROJO, { s: 14, r: 7, inner: Array.from({ length: 8 }, (_, i) => { const a = 24 + (i * 2 + 1) * 67.8, b = 66 + (i * 2 + 1) * 62.8; return flat(poly([[b, 70], [b + 62.8, 70], [a + 67.8, 210], [a, 210]]), CREMA); }).join('') });
  s += Array.from({ length: 17 }, (_, i) => vol(blob([[24 + i * 67.8, 188, .1], [91.8 + i * 67.8, 188, .1], [88 + i * 67.8, 214], [58 + i * 67.8, 228], [28 + i * 67.8, 214]]), i % 2 ? CREMA : ROJO, { s: 6, r: 3, shc: i % 2 ? CREMAS : '#9c2f45' })).join('');
  // letrero
  s += vol(rrect(486, 60, 228, 82, 20), '#5a3a78', { s: 9, r: 5 }) + stroke(rrect(498, 71, 204, 60, 13), SOL, 4, .8) + pon(olla(BREW.sopa), 600, 126, .66) + pon(cuchillo(), 536, 104, .7, -32) + pon(vol(limb([[0, 30], [0, 4], [0, -6]], [8, 7, 8]), MAD, { s: 2, r: 2 }) + vol(ell(0, -17, 13, 16), '#dba05c', { s: 4, r: 3 }), 664, 104, .9, 30);
  return s;
}
/** El mesón del centro va aparte: quien pasa por detrás queda tapado. */
export const isla = () => { let s = flat(rrect(326, 812, 548, 46, 20), '#5a2a3c', .3) + tope(334, 724, 532, 82, 40, ROJO, 5); for (const p of PUESTOS.filter(p => p.y === 775)) s += p.tipo === 'tabla' ? tablaPicar(p.x, 766) : manteles(p.x, 766); return s; };

/* ---------- la tortuga ---------- */
export const cabezaT = () => { const c = '#5fae9b'; return vol(limb([[-150, 40], [-70, 26], [10, -28]], [150, 128, 118]), c, { s: 20, r: 9 }) + [[-96, 20], [-60, 44], [-112, 62]].map(([x, y]) => flat(ell(x, y, 13, 9), sh(c, .5), .7)).join('') + vol(blob([[-62, -70], [6, -108], [90, -92], [134, -34], [120, 26], [50, 48], [-34, 24]]), c, { s: 19, r: 9 }) + stroke(line([[28, 14], [66, 24], [108, 4]]), '#2a5f57', 7) + flat(ell(2, -2, 22, 13), '#ff9f8a', .6) + eye(40, -46, 17, { iris: '#2f6b63', look: [3, 1] }) + stroke(line([[18, -76], [40, -84], [62, -76]]), '#2a5f57', 7) + flat(ell(120, -28, 4, 5), '#2a5f57'); };
export const pataT = () => { const c = '#4f9c8a'; return vol(blob([[-66, -190], [66, -190], [74, -40], [62, 0, .4], [-62, 0, .4], [-74, -40]]), c, { s: 20, r: 8 }) + [-38, 0, 38].map(k => vol(ell(k, -7, 15, 11), '#f3f4d8', { s: 3, r: 2 })).join('') + [[-22, -120], [26, -96], [-6, -70]].map(([x, y]) => flat(ell(x, y, 14, 11), sh(c, .6), .7)).join(''); };
export const colaT = () => vol(limb([[60, -10], [0, 10], [-60, 34]], [64, 40, 12]), '#5fae9b', { s: 12, r: 6 });
/** Tortuga con cocina, para el mapa y los botones. */
export { parche };

/* ---------- paisaje ---------- */
const casa = (c, t, w = 74) => vol(rrect(-w / 2, -66, w, 66, 5), c, { s: 8, r: 4, shc: '#b98a86' }) + vol(poly([[-w / 2 - 12, -62], [0, -112], [w / 2 + 12, -62]]), t, { s: 9, r: 5 }) + vol(rrect(-11, -34, 22, 34, 6), '#8a5a3c', { s: 3, r: 2 }) + [-1, 1].map(k => flat(rrect(k * 24 - 8, -46, 16, 16, 4), '#ffe48a')).join('') + vol(rrect(12, -112, 14, 24, 3), '#8a6d86', { s: 3, r: 2 });
export const PAISAJE = {
  casa0: () => casa('#fff6e2', '#e2574c'), casa1: () => casa('#d8f0e2', '#f2a65e', 92), casa2: () => casa('#ffe0d0', '#5b7ac0', 66),
  arbol: () => vol(rrect(-9, -46, 18, 48, 6), '#8a5a3c', { s: 4, r: 3 }) + vol(cloudy(0, -84, 46, 44, 10, 9), '#4fae6a', { s: 13, r: 6 }), pino: () => vol(rrect(-7, -24, 14, 26, 4), '#8a5a3c', { s: 3, r: 2 }) + [[-20, 44], [-52, 36], [-84, 26]].map(([y, w]) => vol(poly([[-w, y], [0, y - 52], [w, y]]), '#3a9a78', { s: 9, r: 5 })).join(''),
  faro: () => vol(poly([[-30, 0], [-20, -150], [20, -150], [30, 0]]), '#fff6ea', { s: 11, r: 5, shc: '#a79ccf', inner: [-120, -66, -14].map(y => flat(rrect(-40, y, 80, 26, 0), '#e2574c')).join('') }) + vol(rrect(-24, -184, 48, 36, 6), '#ffe48a', { s: 5, r: 3 }) + vol(poly([[-30, -182], [0, -212], [30, -182]]), '#5b7ac0', { s: 6, r: 4 }),
  nube: () => vol(blob([[-88, 14], [-96, -8], [-70, -24], [-52, -22], [-40, -50], [-6, -58], [22, -44], [30, -28], [54, -38], [82, -20], [84, 4], [70, 14]]), '#ffffff', { s: 12, r: 5, shc: '#b9c4e6' }), farol: () => luz(0, -88, 74, '#ffe48a', .8) + vol(rrect(-5, -84, 10, 86, 4), LILA, { s: 3, r: 2 }) + vol(ell(0, -90, 17, 18), '#ffe9a0', { s: 4, r: 3 }),
  velero: () => vol(blob([[-44, -14, .2], [44, -14, .2], [28, 6], [-28, 6]]), '#e2574c', { s: 6, r: 4 }) + stroke('M0 -14L0 -88', '#8a5a3c', 5) + vol(poly([[5, -84], [44, -22], [5, -22]]), '#fffaf0', { s: 5, r: 3, shc: '#a79ccf' }) + vol(poly([[-5, -70], [-32, -22], [-5, -22]]), SOL, { s: 5, r: 3 }),
};
export const COSAS_C = () => ({
  ...Object.fromEntries(Object.entries(ING).map(([n, f]) => ['i_' + n, f()])), ...Object.fromEntries(Object.entries(PICADO).map(([n, f]) => ['p_' + n, f()])), ...Object.fromEntries(Object.entries(PLATO).map(([n, f]) => [n === 'plato' ? 'plato' : 'd_' + n, f()])),
  sucio1: pila(1, 1), sucio2: pila(2, 1), sucio3: pila(3, 1), ...Object.fromEntries(Object.entries(BREW).map(([n, c]) => ['olla_' + n, olla(c)])), olla_negra: olla('#3a2430', { quema: 1 }), granolla: granolla(), extintor: extintor(), cuchillo: cuchillo(),
  gaviota0: gaviota(0), gaviota1: gaviota(1), gaviota2: gaviota(2), gaviota3: gaviota(3), rodante: rodante(), comanda: comanda(), fragmento: fragmentoC(), ...Object.fromEntries(VECINOS.map((f, i) => ['vecino' + i, f()])),
  ...Object.fromEntries(Object.entries(GLOBOS_C).map(([n, f]) => [n, f()])), ...Object.fromEntries(Object.entries(TESOROS_C).map(([n, f]) => ['t_' + n, f()])),
});
