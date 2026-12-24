// La Cafetera por dentro: corte de la nave, puestos, objetos y fallas de «Nave en emergencia».
import { vol, flat, stroke, g, ell, blob, line, poly, limb, rrect, cloudy, furry, shine, sh, li, mix, uid, eye, INK } from './core.mjs';
import { starPath } from './outfits.mjs';
import { label } from './logo.mjs';
import { DIBUJO } from './medallas.mjs';
import { CUBIERTAS as Q, ESCALERAS, FUGAS, CAJAS, PUESTOS, REJILLAS, ANCHO, ALTO } from '../../shared/nave/mapa.js';

const ALU = '#dfe4f1', ALUS = '#6f74a8', CU = '#e88a4c', CUL = '#ffb27a', LILA = '#7a5fa8', LILAC = '#a488cf', AGUA = '#45d6c4', SOL = '#ffd154', ROJO = '#ff5f6d', CREMA = '#fff1d6';
const grad = (id, stops, x = 0) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x}" y2="${x ? 0 : 1}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`).join('')}</linearGradient>`;
export const luz = (x, y, r, c, op = .6, ry = r) => { const i = uid('w'); return `<radialGradient id="${i}"><stop offset="0" stop-color="${c}" stop-opacity="${op}"/><stop offset=".45" stop-color="${c}" stop-opacity="${op * .42}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>` + flat(ell(x, y, r, ry), `url(#${i})`); };
const pon = (s, x, y, k = 1, r = 0, f = 1) => g(s, `translate(${x} ${y})${r ? ` rotate(${r})` : ''} scale(${k * f} ${k})`);

/* ---------- siluetas ---------- */
const alta = blob([[304, 876, .2], [299, 540, .4], [284, 236, .3], [310, 192, .5], [440, 146, .8], [570, 118, .9], [700, 108, .9], [830, 118, .9], [960, 146, .8], [1090, 192, .5], [1116, 236, .3], [1101, 540, .4], [1096, 876, .2]]);
const baja = blob([[318, 896, .2], [1082, 896, .2], [1108, 1010, .8], [1156, 1190, .8], [1232, 1452, .5], [1238, 1498, .3], [1206, 1520, .3], [194, 1520, .3], [162, 1498, .3], [168, 1452, .5], [244, 1190, .8], [292, 1010, .8]]);
const SALAS = [
  blob([[330, 500, 0], [324, 262, .3], [344, 226, .5], [460, 188, .8], [580, 164, .9], [700, 156, .9], [820, 164, .9], [940, 188, .8], [1056, 226, .5], [1076, 262, .3], [1070, 500, 0]]),
  blob([[336, 560, .3], [360, 536, .3], [1040, 536, .3], [1064, 560, .3], [1062, 830, 0], [338, 830, 0]]),
  blob([[338, 944, .3], [360, 922, .3], [1040, 922, .3], [1062, 944, .3], [1118, 1150, 0], [282, 1150, 0]]),
  blob([[274, 1206, .3], [296, 1186, .3], [1104, 1186, .3], [1126, 1206, .3], [1190, 1450, 0], [210, 1450, 0]]),
];
const TINTES = [['#5c458c', '#43306c'], ['#54478f', '#3d3170'], ['#5f3f82', '#442c63'], ['#5d3670', '#46265a']];

/* ---------- ventanas ---------- */
const panoramica = rrect(574, 236, 252, 128, 58);
const OJOS = [[700, 636, 60], [402, 986, 32], [998, 986, 32]];
/** Lo que se recorta de la nave para ver el espacio de verdad detrás. */
export const huecos = () => flat(panoramica, '#fff') + OJOS.map(([x, y, r]) => flat(ell(x, y, r), '#fff')).join('');
const vidrio = (d, x, y, w, h) => { const c = uid('v'); return `<clipPath id="${c}"><path d="${d}"/></clipPath><g clip-path="url(#${c})">` + flat(poly([[x - w * .5, y + h * .1], [x - w * .1, y - h * .6], [x + w * .08, y - h * .6], [x - w * .32, y + h * .5]]), '#ffffff', .13) + flat(poly([[x + w * .02, y + h * .5], [x + w * .3, y - h * .6], [x + w * .36, y - h * .6], [x + w * .08, y + h * .5]]), '#ffffff', .1) + '</g>' + stroke(d, '#1b0f33', 5, .55); };
const marco = (x, y, r) => `<g fill-rule="evenodd">${flat(ell(x, y, r + 17) + ell(x, y, r), CU)}</g>` + stroke(ell(x - 1, y - 1.5, r + 14), CUL, 4, .9) + stroke(ell(x + 1, y + 2, r + 3), '#a4552a', 4, .7) + Array.from({ length: 8 }, (_, i) => { const t = i * Math.PI / 4 + .3; return flat(ell(x + Math.cos(t) * (r + 8.5), y + Math.sin(t) * (r + 8.5), 3.2), '#a4552a'); }).join('') + vidrio(ell(x, y, r), x, y, r * 2, r * 2);

/* ---------- piezas ---------- */
const cano = (pts, w = 22) => vol(limb(pts, pts.map(() => w), { cap0: 0, cap1: 0 }), CU, { s: 6, r: 4 });
const union = (x, y, r = 0, k = 1) => pon(vol(rrect(-19, -9, 38, 18, 5), CUL, { s: 4, r: 3 }) + flat(ell(-12, 0, 2.4), '#a4552a') + flat(ell(12, 0, 2.4), '#a4552a'), x, y, k, r);
const escalera = ({ x, a, b }) => {
  const y0 = Q[a].y - 78, y1 = Q[b].y; let s = '';
  for (let y = Q[a].y - 48; y < y1 - 8; y += 36) s += vol(rrect(x - 30, y, 60, 9, 4), '#fff1d6', { s: 3, r: 2, shc: '#a78fc0' });
  for (const k of [-1, 1]) s += vol(limb([[x + k * 31, y1], [x + k * 31, (y0 + y1) / 2], [x + k * 31, y0 + 14], [x + k * 25, y0]], [10, 10, 10, 8]), SOL, { s: 3, r: 2, shc: '#c57f1d' });
  return s;
};
const piso = d => {
  const { y } = Q[d], [x0, x1] = [[330, 1070], [338, 1062], [282, 1118], [210, 1190]][d], h = d === 3 ? 62 : 38;
  let s = flat(rrect(x0 - 4, y, x1 - x0 + 8, h, 2), '#2a1a45') + flat(rrect(x0 - 4, y + 8, x1 - x0 + 8, 9, 0), '#1d1034', .8);
  for (let x = x0 + 26; x < x1 - 10; x += 52) s += flat(ell(x, y + 27, 3), '#5a4286');
  s += flat(rrect(x0 - 4, y - 3, x1 - x0 + 8, 11, 0), CU) + flat(rrect(x0 - 4, y - 3, x1 - x0 + 8, 4, 0), '#ffc08d') + flat(rrect(x0 - 4, y + 6, x1 - x0 + 8, 2, 0), '#a4552a');
  for (const e of ESCALERAS) if (e.a === d) s += flat(rrect(e.x - 45, y - 4, 90, h + 6, 6), '#150b29') + vol(rrect(e.x - 52, y - 6, 12, 15, 4), SOL, { s: 2, r: 2 }) + vol(rrect(e.x + 40, y - 6, 12, 15, 4), SOL, { s: 2, r: 2 });
  return s;
};
const lampara = (x, y) => luz(x, y + 26, 150, '#ffe9b0', .32) + stroke(`M${x} ${y - 26}L${x} ${y}`, '#241433', 5) + vol(blob([[x - 25, y + 17, .3], [x - 13, y - 3, .5], [x, y - 8], [x + 13, y - 3, .5], [x + 25, y + 17, .3]]), AGUA, { s: 5, r: 3 }) + flat(ell(x, y + 18, 15, 7), '#fff6cf');
const rejilla = (x, y) => vol(rrect(x - 27, y - 40, 54, 30, 7), '#8d7bb4', { s: 4, r: 2 }) + flat(rrect(x - 20, y - 34, 40, 18, 4), '#1b0f33') + [0, 1, 2].map(i => stroke(`M${x - 17} ${y - 30 + i * 5.6}L${x + 17} ${y - 30 + i * 5.6}`, '#6b5a94', 2.6)).join('');
const taza = (x, y, c, r = 0) => pon(stroke(ell(13, 2, 7, 7), sh(c, .5), 4) + vol(blob([[-13, -11, .1], [13, -11, .1], [11, 8], [5, 13], [-5, 13], [-11, 8]]), c, { s: 4, r: 2 }) + flat(ell(0, -11, 13, 3.4), '#7a4a2c'), x, y, 1, r);

/** Curita gigante: el parche del casco. */
export const parche = (k = 1, r = 0) => pon(vol(rrect(-42, -16, 84, 32, 16), '#ffb58f', { s: 6, r: 4, inner: [-31, -24, 24, 31].flatMap(x => [-6, 5].map(y => flat(ell(x, y, 2.2), '#d9764f'))).join('') }) + vol(rrect(-14, -13, 28, 26, 5), '#fff3df', { s: 4, r: 2, shc: '#d2a58f' }) + flat(starPath(0, 0, 8, 4), ROJO), 0, 0, k, r);
/** Saco de café. */
export const saco = (k = 1) => pon(vol(blob([[-34, 0, .4], [-42, -26], [-34, -52], [-14, -60], [-19, -76, .4], [0, -71], [18, -77, .4], [14, -60], [35, -52], [42, -26], [34, 0, .4], [0, 3]]), '#d9a66b', { s: 10, r: 5, inner: stroke(line([[-40, -44], [-20, -50], [0, -46], [20, -50], [40, -44]]), '#b8814b', 3, .5) + stroke(line([[-44, -14], [-20, -9], [0, -12], [24, -8], [44, -14]]), '#b8814b', 3, .5) }) + vol(rrect(-16, -65, 32, 8, 4), ROJO, { s: 2, r: 1.5 }) + g(vol(ell(0, 0, 11, 15), '#6e3b22', { s: 3, r: 2 }) + stroke(line([[1, -13], [-3, -4], [4, 4], [0, 13]]), '#c98a5c', 2.6), 'translate(0 -28) rotate(24)'), 0, 0, k);
/** Extintor de espuma. */
export const extintor = (k = 1) => pon(stroke(line([[10, -72], [28, -66], [30, -44], [24, -30]]), '#3c2a52', 7) + vol(blob([[17, -34, .3], [31, -36, .3], [35, -12, .3], [19, -10, .3]]), '#3c2a52', { s: 3, r: 2 }) + vol(rrect(-19, -60, 38, 60, 13), '#f0412f', { s: 8, r: 4 }) + flat(rrect(-19, -38, 38, 17, 0), '#fff3df') + flat(blob([[0, -37], [6, -30], [5, -24], [0, -22], [-5, -24], [-6, -30]]), '#ff8a3c') + vol(rrect(-9, -72, 18, 14, 4), '#cfd6e8', { s: 3, r: 2, shc: ALUS }) + vol(blob([[-10, -76, .3], [16, -82, .3], [18, -75, .3], [-10, -69, .3]]), '#3c2a52', { s: 2, r: 1.5 }), 0, 0, k);

const cajaCable = (x, y, rota) => pon(
  rota
    ? luz(0, 0, 62, '#ffe98a', .55) + vol(rrect(-27, -32, 54, 64, 10), '#6b4f8c', { s: 5, r: 3 }) + flat(rrect(-20, -25, 40, 50, 6), '#150b29') + stroke(line([[-12, -24], [-14, -8], [-4, -2]]), ROJO, 6) + stroke(line([[12, 24], [14, 10], [5, 5]]), SOL, 6) + flat(ell(-3, -1, 4.6), '#ffd8a0') + flat(ell(4, 4, 4.6), '#ffd8a0') + pon(vol(rrect(0, -30, 13, 60, 5), '#8d7bb4', { s: 3, r: 2 }), 28, 0, 1, 8) + flat(ell(0, -38, 5), ROJO)
    : vol(rrect(-27, -32, 54, 64, 10), '#8d7bb4', { s: 6, r: 4 }) + vol(rrect(-19, -24, 38, 48, 6), '#a895cf', { s: 4, r: 2 }) + flat(poly([[4, -17], [-10, 3], [-1, 3], [-4, 17], [10, -4], [1, -4]]), SOL) + flat(ell(0, -38, 5), AGUA), x, y);
export const caja = cajaCable;

const consola = () => {
  let s = luz(700, 396, 96, AGUA, .38);
  s += vol(blob([[630, 500, .2], [646, 428, .4], [754, 428, .4], [770, 500, .2]]), LILA, { s: 9, r: 5 }) + vol(blob([[612, 436, .4], [628, 404, .4], [772, 404, .4], [788, 436, .4]]), LILAC, { s: 6, r: 4 });
  for (const [c, x] of [[ROJO, 642], [SOL, 668], [AGUA, 752]]) s += vol(blob([[x - 9, 420, .4], [x - 8, 412], [x, 408], [x + 8, 412], [x + 9, 420, .4], [x, 424]]), c, { s: 2, r: 2 });
  // volante del escudo
  s += stroke(ell(710, 420, 22, 9), '#4a3768', 7) + stroke(ell(710, 418, 22, 9), '#ffb27a', 5);
  s += vol('M700 446L724 453C724 474 716 484 700 491C684 484 676 474 676 453Z', AGUA, { s: 5, r: 3 }) + stroke(line([[689, 467], [697, 475], [712, 459]], .2), '#fff', 5);
  return s;
};
const mueble = () => {
  let s = pon(parche(.72), 676, 742, 1, -64) + pon(parche(.72), 704, 736, 1, -92) + pon(parche(.72), 730, 744, 1, -118);
  s += vol(rrect(638, 752, 124, 78, 12), '#e2574c', { s: 8, r: 5 }) + vol(rrect(630, 742, 140, 18, 8), '#fff1d6', { s: 5, r: 3, shc: '#a78fc0' }) + flat(rrect(652, 772, 96, 46, 8), '#b93c40') + pon(parche(.66), 700, 795, 1, -14);
  return s;
};
const porta = () => {
  let s = vol(rrect(648, 1018, 104, 126, 16), '#e2574c', { s: 8, r: 5 }) + flat(rrect(660, 1030, 80, 102, 10), '#2b1836') + flat(rrect(660, 1030, 80, 26, 10), '#43246b', .8);
  s += pon(vol(ell(0, 0, 15), '#fff3df', { s: 3, r: 2 }) + flat(blob([[0, -10], [7, -1], [5, 7], [0, 9], [-5, 7], [-7, -1]]), '#ff7a3c'), 700, 1016, 1);
  return s;
};
const bodega = () => {
  const p = (x, y, k, r = 0) => pon(saco(), x, y, k, r);
  return p(1054, 1110, .82, 4) + p(1080, 1149, .84, 3) + p(1030, 1149, .88, -2) + p(1058, 1150, .84, 1);
};
const caldera = () => {
  let s = luz(700, 1370, 270, '#ff9a4d', .42);
  // salida de vapor hacia arriba
  s += vol(rrect(668, 1186, 64, 62, 10), CU, { s: 8, r: 5 }) + vol(rrect(656, 1228, 88, 16, 7), CUL, { s: 4, r: 3 });
  for (const x of [622, 778]) s += vol(limb([[x, 1400], [x + (x < 700 ? -12 : 12), 1450]], [30, 24]), '#7a4526', { s: 6, r: 3 });
  s += vol(ell(700, 1342, 112, 106), CU, { s: 20, r: 9 }) + stroke(line([[590, 1330], [640, 1300], [700, 1292], [760, 1300], [810, 1330]]), '#a4552a', 5, .5) + shine(646, 1276, 26, 11, -34, .5);
  for (let i = 0; i < 13; i++) { const t = Math.PI * (1.08 + i * .07); s += flat(ell(700 + Math.cos(t) * 102, 1342 + Math.sin(t) * 96, 3.4), '#a4552a'); }
  // puerta del horno: el fuego lo anima el juego
  s += vol(ell(700, 1372, 62, 58), '#5a3a55', { s: 7, r: 5 }) + flat(ell(700, 1372, 47, 43), '#1b0a1f') + flat(ell(700, 1392, 38, 22), '#5a1a1f', .8);
  for (let i = 0; i < 8; i++) { const t = i * Math.PI / 4 + .39; s += flat(ell(700 + Math.cos(t) * 54, 1372 + Math.sin(t) * 50, 3), '#cfd6e8'); }
  return s;
};
/** Reloj de presión, sin aguja. */
const reloj = (x, y, r) => vol(ell(x, y, r + 8), CUL, { s: 5, r: 3 }) + vol(ell(x, y, r), '#fff6e6', { s: 6, r: 2, shc: '#a78fc0' }) + [[-120, -40, ROJO], [-38, 30, SOL], [32, 120, AGUA]].map(([a, b, c]) => { const P = t => [x + Math.sin(t * Math.PI / 180) * r * .74, y - Math.cos(t * Math.PI / 180) * r * .74]; const [p, q, m] = [P(a), P(b), P((a + b) / 2)]; return stroke(line([p, P(a + (b - a) * .25), m, P(a + (b - a) * .75), q]), c, r * .17); }).join('');
export const RELOJ = { x: 700, y: 1268, r: 25 };

const guirnalda = (pts, cs) => { const d = line(pts); let s = stroke(d, '#241433', 4); pts.slice(1, -1).forEach(([x, y], i) => { const c = cs[i % cs.length]; s += luz(x, y + 11, 26, c, .6) + flat(rrect(x - 4, y - 1, 8, 7, 2), '#241433') + vol(blob([[x, y + 4], [x + 7, y + 11], [x, y + 20], [x - 7, y + 11]]), c, { s: 2, r: 2 }); }); return s; };
const cuadro = (x, y, w, h, inner, rot = 0) => pon(vol(rrect(-w / 2, -h / 2, w, h, 6), '#c98a4b', { s: 4, r: 3 }) + flat(rrect(-w / 2 + 6, -h / 2 + 6, w - 12, h - 12, 3), '#ffe9c4') + inner, x, y, 1, rot);
const corazon = (x, y, k, c) => pon(flat('M0 82C-30 52 -108 10 -108 -44C-108 -86 -78 -106 -48 -106C-24 -106 -8 -94 0 -74C8 -94 24 -106 48 -106C78 -106 108 -86 108 -44C108 10 30 52 0 82Z', c), x, y, k);
const planta = (x, y, k = 1) => pon([[-34, -70, -30], [-14, -96, -10], [12, -92, 12], [34, -66, 32], [0, -64, 0]].map(([a, b, r]) => stroke(line([[0, -26], [a * .5, b * .6], [a, b]]), '#3f8a4c', 4) + pon(vol(blob([[0, 14, .2], [-13, 0], [-8, -20], [0, -30, .2], [8, -20], [13, 0]]), '#67bf47', { s: 4, r: 3 }), a, b, 1, r)).join('') + vol(blob([[-24, -32, .2], [24, -32, .2], [18, 0, .3], [-18, 0, .3]]), '#fff1d6', { s: 5, r: 3, shc: '#a78fc0' }) + flat(rrect(-23, -24, 46, 8, 0), ROJO), x, y, k);
const frasco = (x, y, c, h = 40) => vol(rrect(x - 14, y - h, 28, h, 7), '#cfeef5', { s: 4, r: 3, inner: flat(rrect(x - 14, y - h * .62, 28, h, 0), c) }) + vol(rrect(x - 11, y - h - 8, 22, 10, 4), '#8a5a3c', { s: 2, r: 2 });

/* ---------- nave completa ---------- */
/** Todo lo que no se mueve. Se recorta con huecos() y encima va marcos(). */
export function nave() {
  let s = '';
  // toberas, aletas, asa, pico y perilla: por fuera
  for (const x of [430, 700, 970]) s += vol(blob([[x - 62, 1512, .2], [x + 62, 1512, .2], [x + 82, 1580, .3], [x - 82, 1580, .3]]), '#4a3768', { s: 10, r: 5 }) + vol(rrect(x - 90, 1570, 180, 20, 9), CU, { s: 5, r: 4 });
  for (const f of [1, -1]) s += g(vol(blob([[214, 1290, .3], [150, 1330, .6], [74, 1430, .6], [40, 1580, .2], [120, 1540, .6], [206, 1530, .3]]), CU, { s: 14, r: 7 }) + stroke(line([[190, 1350], [130, 1420], [92, 1500]]), '#ffc08d', 8, .7), f < 0 ? 'translate(1400 0) scale(-1 1)' : '');
  s += stroke(line([[1090, 268], [1196, 262], [1276, 322], [1284, 470], [1236, 640], [1152, 722]]), '#1f1233', 74) + stroke(line([[1090, 268], [1196, 262], [1276, 322], [1284, 470], [1236, 640], [1152, 722]]), '#33204f', 62) + stroke(line([[1100, 250], [1196, 244], [1262, 300], [1268, 440]]), '#6b4f8c', 11, .9);
  s += vol(rrect(1070, 226, 58, 88, 16), ALU, { s: 8, r: 5, shc: ALUS }) + vol(rrect(1078, 676, 92, 74, 16), ALU, { s: 8, r: 5, shc: ALUS });
  s += vol(blob([[312, 214, .2], [214, 206, .6], [118, 156, .2], [150, 250, .5], [214, 340, .7], [312, 392, .2]]), ALU, { s: 16, r: 8, shc: ALUS });
  s += vol(rrect(672, 84, 56, 34, 8), CU, { s: 5, r: 3 }) + vol(ell(700, 58, 45, 42), '#3c2a52', { s: 12, r: 7 }) + shine(684, 40, 13, 7, -30, .5);
  // cuerpo de aluminio
  s += vol(baja, ALU, { s: 22, r: 11, shc: ALUS });
  s += flat(poly([[270, 1120], [316, 900], [330, 900], [286, 1120]]), '#ffffff', .4);
  s += vol(alta, ALU, { s: 22, r: 11, shc: ALUS });
  // cintura de cobre
  s += vol(rrect(276, 858, 848, 56, 24), CU, { s: 10, r: 6 }) + [0, 1].map(i => stroke(`M300 ${876 + i * 18}L1100 ${876 + i * 18}`, '#a4552a', 4, .5)).join('') + shine(420, 868, 70, 5, 0, .5);
  // salas
  SALAS.forEach((d, i) => {
    const c = uid('s'), w = uid('W'), y = Q[i].y, y0 = [150, 530, 916, 1180][i];
    s += grad(w, [[0, TINTES[i][0]], [1, TINTES[i][1]]]) + `<clipPath id="${c}"><path d="${d}"/></clipPath>` + flat(d, `url(#${w})`) + `<g clip-path="url(#${c})">`;
    for (let k = 0; k < 13; k++) s += flat(poly([[190 + k * 84, y0 - 10], [232 + k * 84, y0 - 10], [228 + k * 84, y + 4], [186 + k * 84, y + 4]]), k % 2 ? '#ffffff' : '#1b0f33', k % 2 ? .04 : .07);
    s += flat(rrect(180, y - 58, 1040, 60, 0), '#1b0f33', .2) + flat(rrect(180, y - 62, 1040, 6, 0), CU, .55) + flat(rrect(180, y - 62, 1040, 2, 0), '#ffc08d', .5);
    const id = uid('t'); s += grad(id, [[0, '#120824', .62], [1, '#120824', 0]]) + flat(rrect(180, y0 - 10, 1040, 96, 0), `url(#${id})`);
    s += '</g>' + stroke(d, '#1b0f33', 9, .55);
  });
  // cañerías
  s += cano([[668, 1208], [560, 1206], [372, 1206], [310, 1216], [300, 1250], [300, 1448]]) + cano([[732, 1208], [820, 1206], [868, 1212], [880, 1240], [880, 1448]]);
  s += cano([[478, 1148], [478, 1030], [478, 924]]) + cano([[916, 1148], [916, 1030], [916, 924]]);
  s += cano([[514, 828], [514, 690], [514, 538]]) + cano([[886, 828], [886, 690], [886, 538]]);
  s += cano([[535, 498], [535, 380], [535, 250], [544, 214], [584, 198], [700, 192], [816, 198], [856, 214], [865, 250], [865, 380], [865, 498]]);
  for (const f of FUGAS) s += union(f.x, Q[f.d].y - f.h - 26) + union(f.x, Q[f.d].y - f.h + 26);
  for (const [x, y] of [[300, 1440], [880, 1440], [478, 1140], [916, 1140], [478, 932], [916, 932], [514, 820], [886, 820], [514, 546], [886, 546], [535, 490], [865, 490]]) s += union(x, y);
  // vida a bordo
  s += guirnalda([[346, 268], [398, 262], [450, 250], [500, 226]], [SOL, ROJO]) + guirnalda([[900, 226], [950, 250], [1002, 262], [1054, 268]], [AGUA, SOL]);
  s += cuadro(386, 366, 64, 74, corazon(0, 2, .2, ROJO), -4);
  s += lampara(612, 566) + lampara(790, 566) + lampara(520, 952) + lampara(878, 952) + lampara(520, 1240) + lampara(1060, 1236);
  s += stroke('M352 596L394 596', '#241433', 5) + taza(370, 616, ROJO, 8);
  s += cuadro(1030, 632, 58, 74, flat(ell(0, -4, 17), '#2b1836') + flat(ell(0, -4, 11), SOL) + stroke(ell(0, -4, 25, 8, -18), '#e88a4c', 4) + stroke('M-14 26L14 26', '#c98a4b', 4), 3);
  s += planta(1031, 828, .82);
  s += vol(rrect(612, 966, 176, 11, 4), '#c98a4b', { s: 3, r: 2 }) + frasco(636, 966, '#6e3b22', 34) + frasco(670, 966, '#d9a66b', 28) + frasco(728, 966, '#6e3b22', 38) + taza(762, 953, SOL);
  s += cuadro(530, 1340, 66, 60, corazon(-1, 2, .19, '#b9c2ff') + stroke('M-1 -12L-4 0L3 6L0 18M-20 -4L-6 2L12 -3L20 1', '#ffe9c4', 4), -5);
  s += label('LA CAFETERA', 21, '#ffd2a6', { x: 700, y: 893, anchor: 'middle', edge: '#a4552a', ew: 5, track: 2 });
  s += [[1010, 1436, 12], [1032, 1441, -30], [560, 1440, 50], [592, 1443, 0], [842, 1442, 20]].map(([x, y, r]) => pon(vol(ell(0, 0, 8, 6), '#6e3b22', { s: 2, r: 1.5 }) + stroke(line([[-6, 0], [0, 1.5], [6, 0]]), '#c98a5c', 1.6), x, y, 1, r)).join('');
  for (const r of REJILLAS) s += rejilla(r.x, Q[r.d].y - 12);
  // puestos
  s += caldera() + reloj(RELOJ.x, RELOJ.y, RELOJ.r) + bodega() + porta() + mueble();
  Q.forEach((_, d) => { s += piso(d); });
  ESCALERAS.forEach(e => { s += escalera(e); });
  s += consola();
  return s;
}
/** Marcos de las ventanas y brillo del casco. */
export function marcos() {
  let s = `<g fill-rule="evenodd">${flat(rrect(556, 218, 288, 164, 76) + panoramica, CU)}</g>` + stroke(rrect(560, 222, 280, 156, 72), CUL, 5, .9) + stroke(panoramica, '#a4552a', 5, .6) + vidrio(panoramica, 700, 300, 252, 128);
  for (const [x, y] of [[592, 236], [808, 236], [592, 364], [808, 364], [700, 227], [700, 373]]) s += flat(ell(x, y, 4), '#a4552a');
  for (const [x, y, r] of OJOS) s += marco(x, y, r);
  return s;
}

/* ---------- fallas, visitas y espacio ---------- */
/** Grieta en la pared; f = lado de la nave. */
export const grieta = () => {
  const d = poly([[-46, -30], [-20, -18], [-26, -48], [-4, -22], [12, -52], [14, -16], [44, -24], [24, -2], [48, 14], [20, 14], [22, 44], [2, 20], [-18, 48], [-16, 14], [-48, 18], [-26, 0]]);
  return luz(0, 0, 84, '#7fd2ff', .4) + flat(d, '#150b29') + stroke(d, '#dfe4f1', 5) + flat(poly([[-22, -12], [-6, -12], [6, -24], [8, -8], [22, -6], [12, 2], [14, 18], [0, 10], [-10, 20], [-10, 6]]), '#3a2a7a') + [[-6, -4, 1.6], [6, 4, 1.3], [-1, 9, 1.1]].map(([x, y, r]) => flat(ell(x, y, r), '#fff')).join('') + stroke('M44 -24L66 -34M48 14L70 24M-48 18L-68 30M-46 -30L-64 -44M12 -52L20 -70M-18 48L-24 66', '#dfe4f1', 4, .8);
};
/** Curita ya puesta sobre la grieta. */
export const remiendo = () => pon(parche(1.18), 0, 0, 1, 38) + pon(parche(1.18), 0, 0, 1, -38);
/** Piedras de merengue tostado: tres formas. */
export const roca = v => {
  const f = [[[-44, 8], [-34, -28], [-6, -44], [26, -38], [46, -8], [36, 26], [8, 42], [-28, 36]], [[-38, 18], [-46, -12], [-20, -38], [18, -42], [40, -22], [44, 12], [20, 38], [-14, 40]], [[-46, 0], [-26, -34], [10, -44], [42, -20], [40, 18], [14, 44], [-24, 38]]][v];
  const h = [[[-14, -12, 11], [16, 10, 9], [-6, 20, 6]], [[8, -14, 12], [-18, 8, 9], [16, 18, 6]], [[-10, 2, 13], [18, -10, 7], [8, 22, 6]]][v];
  return vol(blob(f, .8), '#8f7bb8', { s: 13, r: 6, lic: '#d9ccf5', shc: '#43306c' }) + h.map(([x, y, r]) => flat(ell(x, y, r, r * .86), '#5f4d8c') + stroke(line([[x - r * .7, y + r * .5], [x, y + r * .84], [x + r * .7, y + r * .5]]), '#c4b4e6', 2.6, .7)).join('');
};
/** Polizón: una pelusa galáctica. pose 0/1 camina, 2 muerde, 3 se asusta. */
export const pelusa = (pose = 0) => {
  const c = '#ff9fd0', up = pose === 1 ? 4 : 0;
  let s = [-16, 16].map((x, i) => vol(ell(x + (pose === 1 ? (i ? 4 : -4) : 0), -4 - (pose === (i ? 0 : 1) ? 4 : 0), 9, 7), '#b0568c', { s: 3, r: 2 })).join('');
  s += vol(furry(0, -36 - up, 30, 29, 13, 12, .3, pose * 9), c, { s: 9, r: 5, shc: '#a13f92' });
  s += [-11, 13].map((x, i) => vol(limb([[x, -62 - up], [x * 1.5, -78 - up], [x * 1.5 + (i ? 5 : -5), -88 - up]], [5, 4, 4]), '#b0568c', { s: 1.5, r: 1 }) + flat(ell(x * 1.5 + (i ? 5 : -5), -90 - up, 6), SOL)).join('');
  s += pose === 3 ? eye(-11, -42, 10, { mood: 'scared' }) + eye(13, -42, 10, { mood: 'scared' }) + flat(ell(1, -23, 6, 8), INK) : eye(-11, -40 - up, 9, { iris: '#7a3fb0', look: [2, 0] }) + eye(13, -40 - up, 9, { iris: '#7a3fb0', look: [2, 0] }) + (pose === 2 ? flat(blob([[-12, -28, .3], [14, -28, .3], [10, -14], [-8, -14]]), INK) + flat(poly([[-9, -28], [-4, -20], [1, -28]]), '#fff') + flat(poly([[2, -28], [7, -20], [12, -28]]), '#fff') : stroke(line([[-6, -26 - up], [1, -22 - up], [8, -26 - up]]), INK, 3.4) + flat(poly([[-2, -24 - up], [1, -17 - up], [4, -24 - up]]), '#fff'));
  return s;
};
/** Fragmento del corazón que vive en la Nave. */
export const fragmento = () => luz(0, 0, 120, '#ffd9a0', .8) + vol(blob([[-8, -46, .3], [26, -40, .5], [46, -12, .5], [30, 24, .2], [8, 14, .2], [-6, 44, .2], [-30, 12, .3], [-14, -8, .2], [-40, -24, .3]]), '#ff9a4d', { s: 11, r: 6 }) + stroke(blob([[-8, -46, .3], [26, -40, .5], [46, -12, .5], [30, 24, .2], [8, 14, .2], [-6, 44, .2], [-30, 12, .3], [-14, -8, .2], [-40, -24, .3]]), '#fffbe8', 5) + flat(ell(10, -24, 11, 6, -28), '#fff', .6);

/** Planetas para el fondo. */
export const planeta = v => {
  const R = 150;
  if (v === 0) return luz(0, 0, 260, '#ffb98a', .3) + stroke(line([[-268, 46], [-150, -6], [0, -34], [150, -50], [268, -46]]), '#ffe0b0', 17, .55) + vol(ell(0, 0, R), '#ff9f6b', { s: 34, r: 11, inner: flat(blob([[-170, -56], [0, -78], [170, -40], [170, -6], [0, -36], [-170, -12]]), '#ffc48f', .85) + flat(blob([[-170, 52], [0, 34], [170, 62], [170, 88], [0, 70], [-170, 82]]), '#ffc48f', .6) }) + stroke(line([[-268, 46], [-230, 66], [-120, 62], [30, 36], [180, -4], [268, -46]]), '#ffe0b0', 17, .95);
  if (v === 1) return luz(0, 0, 250, '#7ff0dc', .28) + vol(ell(0, 0, R), '#3fb8ac', { s: 34, r: 11, inner: flat(blob([[-130, -80], [-60, -110], [10, -84], [-20, -40], [-90, -30]]), '#f7e3b0', .95) + flat(blob([[20, 10], [90, -20], [130, 30], [80, 80], [10, 64]]), '#f7e3b0', .95) + flat(blob([[-110, 50], [-60, 40], [-50, 84], [-90, 96]]), '#f7e3b0', .9) + stroke(line([[-160, 0], [-60, 8], [40, -10], [160, 4]]), '#ffffff', 11, .4) });
  if (v === 2) return luz(0, 0, 240, '#c5a6ff', .3) + vol(ell(0, 0, R), '#a68bea', { s: 34, r: 11, inner: [[-60, -50, 34], [40, 20, 42], [-40, 70, 24], [80, -70, 20], [10, -100, 16]].map(([x, y, r]) => flat(ell(x, y, r, r * .9), '#8467cf', .9) + stroke(line([[x - r * .7, y + r * .55], [x, y + r * .86], [x + r * .7, y + r * .55]]), '#d8c8ff', 5, .7)).join('') });
  return luz(0, 0, 230, '#ffd0e0', .3) + vol(ell(0, 0, R), '#ffd9c0', { s: 34, r: 11, inner: flat(cloudy(0, 96, 150, 60, 11, 18), '#fff6ea', .95) + flat(ell(-60, -40, 13, 19, 24), '#6e3b22') + flat(ell(40, -70, 13, 19, -30), '#6e3b22') + flat(ell(70, 10, 13, 19, 60), '#6e3b22') });
};
/** El Remolino: un agujero negro de café. Gira en el juego. */
export const remolino = () => {
  let s = luz(0, 0, 430, '#c9773a', .45) + flat(ell(0, 0, 250), '#5a2a1c', .55);
  for (let i = 0; i < 8; i++) {
    const a = i * 45, P = (r, t) => [Math.cos((a + t) * Math.PI / 180) * r, Math.sin((a + t) * Math.PI / 180) * r];
    s += flat(blob([P(338, 0, .2), P(300, 30), P(246, 62), P(186, 96), P(120, 134), P(84, 170), P(80, 120), P(128, 84), P(190, 48), P(256, 16)], .9), ['#8a4a2a', '#b9703a'][i % 2], .95) + stroke(line([P(306, 14), P(246, 46), P(184, 80), P(124, 116)]), i % 2 ? '#f7dcb4' : '#d99a5c', 7, .8);
  }
  return s + vol(ell(0, 0, 112), '#2a0f16', { s: 14, r: 8, lic: '#f0b070' }) + flat(ell(0, 0, 84), '#12050a') + stroke(line([[-54, 10], [-20, -34], [30, -30], [44, 8], [10, 34], [-14, 14], [4, -8]]), '#c98a5c', 8, .8);
};
/** Tesoros que Ola guarda en su red. */
export const TESOROS = {
  cucharita: () => g(vol(limb([[0, 34], [0, 4], [0, -8]], [8, 6, 7]), '#cfd6e8', { s: 2, r: 2, shc: ALUS }) + vol(ell(0, -24, 14, 19), '#dfe4f1', { s: 5, r: 3, shc: ALUS }) + flat(ell(-3, -26, 6, 10, 10), '#ffffff', .7) + flat(starPath(0, 34, 9, 4), SOL), 'rotate(28)'),
  grano: () => vol(ell(0, 0, 25, 34, 28), '#ffc83a', { s: 8, r: 5, shc: '#c57f1d' }) + stroke(line([[14, -28], [-6, -10], [8, 10], [-14, 28]]), '#b06a10', 6) + flat(ell(-10, -12, 5, 8, 28), '#fff6cf', .9),
  estampilla: () => g(vol(rrect(-29, -34, 58, 68, 4), '#fffaf0', { s: 4, r: 2, shc: '#a79ccf' }) + flat(rrect(-22, -27, 44, 54, 2), '#3a2a7a') + flat(ell(2, -2, 15), '#fff0b8') + flat(ell(9, -6, 13), '#3a2a7a') + flat(starPath(-12, -17, 5, 2), '#fff') + flat(starPath(14, 16, 4, 2), '#fff') + Array.from({ length: 7 }, (_, i) => flat(ell(-29, -30 + i * 10, 3), '#6a5a98') + flat(ell(29, -30 + i * 10, 3), '#6a5a98')).join(''), 'rotate(-9)'),
  tornillo: () => g(vol(poly([[-22, -34], [0, -42], [22, -34], [22, -16], [0, -8], [-22, -16]]), CU, { s: 6, r: 4 }) + vol(limb([[0, -12], [0, 24], [0, 38]], [18, 16, 6]), '#dfe4f1', { s: 5, r: 3, shc: ALUS }) + [-2, 8, 18, 28].map(y => stroke(`M-10 ${y}L10 ${y + 5}`, '#8f9abd', 3)).join(''), 'rotate(24)'),
  caracola: () => vol(blob([[-34, 16, .3], [-26, -12], [0, -32], [26, -20], [36, 6], [20, 26], [-10, 28]]), '#ff9ab0', { s: 9, r: 5 }) + stroke(line([[-22, 14], [-14, -8], [6, -18], [20, -4], [10, 12], [-4, 8], [2, -2]]), '#fff0f4', 5) + flat(starPath(24, -26, 9, 4), SOL),
};

/* ---------- globos de ayuda: qué hace falta en cada falla ---------- */
const globo = (inner, c = '#fff8ec') => vol(blob([[-36, -78, .7], [36, -78, .7], [42, -44, .8], [34, -14, .6], [12, -10, .2], [0, 4, .1], [-12, -10, .2], [-34, -14, .6], [-42, -44, .8]]), c, { s: 5, r: 3, shc: '#cbb7d8' }) + inner;
export const GLOBOS = {
  b_llave: () => globo(g(DIBUJO.acero('#fff').replaceAll('#fffaf0', '#2b1836'), 'translate(0 -44) scale(.52)')),
  b_parche: () => globo(pon(parche(.7), 0, -45, 1, -24)), b_extintor: () => globo(pon(extintor(.78), -5, -15)), b_saco: () => globo(pon(saco(.72), 0, -17)),
  b_cable: () => globo(g(DIBUJO.hilo('#fff').replaceAll('#fffaf0', '#2b1836'), 'translate(0 -44) scale(.6)')),
  b_mano: () => globo(g(DIBUJO.corazon('#fff8ec').replaceAll('#fffaf0', '#ff5f6d'), 'translate(0 -44) scale(.6)')),
  b_fuera: () => globo(g(DIBUJO.pelusas('#fff8ec').replaceAll('#fffaf0', '#d85fae'), 'translate(0 -44) scale(.56)')),
  b_escudo: () => globo(g(DIBUJO.muro('#fff8ec').replaceAll('#fffaf0', '#1fa3a8'), 'translate(0 -44) scale(.56)')),
};
/** Herramienta en mano. */
export const llave = () => vol(blob([[-7, 8], [-8, -40], [-8, -78], [-22, -92], [-25, -114], [-14, -132, .3], [-10, -112, .5], [0, -104], [10, -112, .5], [14, -132, .3], [25, -114], [22, -92], [8, -78], [8, -40], [7, 8]]), '#c9d2e4', { s: 5, r: 3, shc: '#5b5c8c', inner: stroke('M0 -66L0 -14', '#8f9abd', 5, .8) });
