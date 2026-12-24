import { vol, flat, stroke, g, ell, blob, line, poly, limb, rrect, cloudy, furry, sh, li, mix, uid, ground, pin, eye, INK } from './core.mjs';
import * as A from './cast.mjs';
import * as P from './props.mjs';
import * as O from './outfits.mjs';
const W = 920, H = 600;
export const PIN = { ola: [8, -150], cielo: [0, -214], pomelo: [50, -232], aji: [8, -112], nube: [2, -58], trigo: [0, -80], boldo: [0, -52], miga: [0, -94] };
const put = (s, x, y, k = 1, f = 1, r = 0) => g(s, `translate(${x} ${y})${r ? ` rotate(${r})` : ''} scale(${(k * f).toFixed(3)} ${k})`);
export const at = (n, x, y, k, f = 1) => [x + PIN[n][0] * k * f, y + PIN[n][1] * k];
const grad = (id, stops, x = 0) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x}" y2="${x ? 0 : 1}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const sag = (a, b, d) => [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + d], b];
const glow = (x, y, r, c, op = .6) => { const i = uid('w'); return `<radialGradient id="${i}"><stop offset="0" stop-color="${c}" stop-opacity="${op}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>` + flat(ell(x, y, r), `url(#${i})`); };
const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/* ---------- 1. Nave en emergencia: La Cafetera ---------- */
export function nave(ancha = 0) {
  const R = rnd(7), ex = ancha ? 200 : 0; let s = grad('nb', [[0, '#1b0f33'], [1, '#43246b']]) + flat(rrect(-ex, 0, W + ex * 2, H, 0), 'url(#nb)');
  for (let i = 0; i < 70 + ex / 3; i++) s += flat(ell(-ex + R() * (W + ex * 2), R() * H, .8 + R() * 1.6), '#fff4d6', .35 + R() * .6);
  s += g(vol(ell(0, 0, 70, 70), '#ff9f6b', { s: 18, r: 6, inner: flat(blob([[-80, -20], [0, -30], [80, -12], [80, 4], [0, -10], [-80, 0]]), '#ffc48f', .8) }) + stroke(ell(0, 6, 112, 22, -14), '#ffe0b0', 7, .85), 'translate(872 72)');
  // asa y pico de la cafetera, por fuera
  s += stroke(line([[856, 170], [910, 176], [908, 330], [862, 380]]), '#241433', 46) + stroke(line([[858, 164], [902, 170], [900, 320]]), '#6b4f8c', 9);
  s += vol(blob([[70, 118, .3], [6, 78, .2], [18, 150], [64, 206, .3]]), '#dfe4f1', { s: 8, r: 4, shc: '#6f74a8' });
  // casco cortado
  s += vol(rrect(34, 28, 846, 552, 92), '#dfe4f1', { s: 14, r: 7, shc: '#6f74a8' });
  const id = uid('q'), room = rrect(62, 56, 790, 496, 70);
  s += `<clipPath id="${id}"><path d="${room}"/></clipPath>` + flat(room, '#3b2a5c') + `<g clip-path="url(#${id})">`;
  s += grad('nw', [[0, '#5a4286'], [.7, '#48346f'], [1, '#3a2959']]) + flat(rrect(62, 56, 790, 500, 0), 'url(#nw)');
  for (let i = 0; i < 9; i++) s += flat(poly([[62 + i * 98, 40], [110 + i * 98, 40], [104 + i * 98, 560], [56 + i * 98, 560]]), i % 2 ? '#ffffff' : '#1b0f33', i % 2 ? .045 : .08);
  // ventanas
  for (const [x, y, r] of [[330, 168, 74], [548, 158, 58]]) {
    const c = uid('v'); s += vol(ell(x, y, r + 15), '#e88a4c', { s: 8, r: 5 }) + `<clipPath id="${c}"><path d="${ell(x, y, r)}"/></clipPath>` + flat(ell(x, y, r), '#1b0f33') + `<g clip-path="url(#${c})">`;
    for (let i = 0; i < 26; i++) s += flat(ell(x - r + R() * 2 * r, y - r + R() * 2 * r, .8 + R() * 1.8), '#fff4d6', .9);
    s += (x < 400 ? g(P.pico(.5, '#fff', '#b9c2ff'), `translate(${x + 26} ${y + 96})`) + vol(ell(x - 30, y + 66, 62, 50), '#7fd8c8', { s: 12, r: 5 }) : vol(ell(x + 18, y - 8, 26), '#ffd98a', { s: 7, r: 3 })) + flat(blob([[x - r, y - r * .2], [x - r * .3, y - r], [x + r * .1, y - r], [x - r, y + r * .5]]), '#ffffff', .16) + '</g>';
    for (let a = 0; a < 360; a += 45) s += flat(ell(x + Math.cos(a * Math.PI / 180) * (r + 8), y + Math.sin(a * Math.PI / 180) * (r + 8), 3.4), '#a4552a');
  }
  // cañerías de cobre
  const cu = '#e88a4c', pipe = (pts, w = 20) => vol(limb(pts, pts.map(() => w), { cap0: 0, cap1: 0 }), cu, { s: 5, r: 3 }), fl = (x, y, r = 0) => g(vol(rrect(-16, -7, 32, 14, 4), '#ffb27a', { s: 3, r: 2 }), `translate(${x} ${y}) rotate(${r})`);
  s += pipe([[40, 84], [240, 84], [450, 82], [660, 84], [760, 96], [786, 150], [786, 330]], 22) + fl(200, 84, 90) + fl(640, 84, 90) + fl(786, 210) + pipe([[786, 330], [786, 420], [830, 440], [880, 440]], 22) + fl(786, 318);
  // medidores
  for (const [x, y, r, a, c] of [[700, 158, 34, 40, '#ff5f6d']]) s += vol(ell(x, y, r + 7), '#ffb27a', { s: 5, r: 3 }) + vol(ell(x, y, r), '#fff6e6', { s: 6, r: 2, shc: '#a78fc0' }) + stroke(line([[x - r * .66, y + r * .24], [x - r * .5, y - r * .5], [x, y - r * .74]]), '#45d6c4', 6) + stroke(line([[x + r * .1, y - r * .72], [x + r * .5, y - r * .5], [x + r * .68, y + r * .2]]), '#ff5f6d', 6) + stroke(`M${x} ${y}L${(x + Math.sin(a * Math.PI / 180) * r * .6).toFixed(1)} ${(y - Math.cos(a * Math.PI / 180) * r * .6).toFixed(1)}`, INK, 5) + flat(ell(x, y, 5), INK);
  // alarma
  s += glow(620, 96, 130, '#ff4d5e', .5) + vol(blob([[600, 108, .3], [602, 84], [620, 74], [638, 84], [640, 108, .3]]), '#ff5f6d', { s: 5, r: 4 }) + vol(rrect(594, 104, 52, 12, 5), '#6b4f8c', { s: 3, r: 2 });
  // piso
  s += flat(rrect(40, 474, 860, 120, 0), '#2a1a45') + stroke('M40 474L900 474', '#e88a4c', 7) + [...Array(16)].map((_, i) => stroke(`M${80 + i * 56} 486L${64 + i * 60} 560`, '#46306b', 4)).join('') + stroke('M40 516L900 516', '#46306b', 4);
  s += '</g>';
  // consola
  s += vol(blob([[262, 486, .2], [286, 392, .4], [560, 392, .4], [588, 486, .2]]), '#7a5fa8', { s: 10, r: 5 }) + vol(blob([[262, 402, .4], [282, 366, .4], [566, 366, .4], [588, 402, .4]]), '#a488cf', { s: 6, r: 4 });
  s += vol(rrect(396, 292, 96, 70, 12), '#2b1836', { s: 5, r: 3, lic: '#a488cf' }) + stroke(line([[406, 330], [424, 330], [432, 312], [444, 346], [454, 322], [462, 330], [482, 330]], .3), '#7ff0dc', 5) + flat(rrect(436, 360, 16, 10, 2), '#2b1836');
  [['#ff5f6d', 322], ['#ffd154', 362], ['#45d6c4', 520]].forEach(([c, x]) => { s += vol(ell(x, 384, 17, 10), '#5a4286', { s: 2, r: 1 }) + vol(blob([[x - 14, 380, .4], [x - 12, 370], [x, 365], [x + 12, 370], [x + 14, 380, .4], [x, 386]]), c, { s: 3, r: 3 }); });
  [306, 350, 394, 438, 482, 526].forEach((x, i) => s += flat(rrect(x, 426, 26, 9, 4), ['#45d6c4', '#ffd154', '#45d6c4', '#ff5f6d', '#45d6c4', '#ffd154'][i], .95) + flat(rrect(x, 446, 26, 9, 4), '#5a4286'));
  // palanca de Pomelo
  s += vol(rrect(212, 452, 62, 30, 8), '#7a5fa8', { s: 5, r: 3 }) + vol(limb([[242, 458], [246, 400], [252, 346]], [10, 10, 10]), '#c3cbdf', { s: 3, r: 2 }) + vol(ell(253, 338, 17), '#ff5f6d', { s: 6, r: 4 });
  // Pomelo, Nube, Ají y Lata
  const kp = .76, bp = O.tubo(-34, -486, 156, 214);
  s += put(ground(70) + bp.back + A.pomelo({ whisk: 0, bow: 0, head: bp.front, body: O.cajita(6, -176, 1) }), 146, 494, kp);
  const kn = .8, bn = O.burbuja(0, -148, 136, 124, { neck: .5 });
  s += put(ground(96) + bn.back + A.nube({ brolly: 0, head: bn.front }), 424, 524, kn);
  const ka = .84, ba = O.burbuja(0, -218, 100, 108, { neck: .44 });
  s += glow(792, 372, 60, '#fff', .5) + [[760, 352, 22], [738, 330, 28], [716, 300, 22], [748, 292, 30], [770, 316, 20]].map(([x, y, r]) => flat(ell(x, y, r), '#ffffff', .5)).join('');
  s += put(ground(80) + ba.back + A.aji({ head: ba.front + vol(rrect(86, -194, 17, 46, 8), '#f08a4b', { s: 4, r: 3 }), body: O.cajita(-8, -98, .0001) }), 640, 528, ka);
  s += put(ground(56) + A.lata({ glow: '#ffd154' }), 296, 546, .5);
  s += P.thread(sag(at('pomelo', 146, 494, kp), at('nube', 424, 524, kn), 40), 3.4) + P.thread(sag(at('nube', 424, 524, kn), at('aji', 640, 528, ka), 34), 3.4);
  // chispas de la falla
  for (const [x, y, r] of [[800, 384, 15], [768, 398, 9], [820, 352, 9]]) s += P.spark(x, y, r, '#ffe98a');
  return s;
}

/* ---------- 2. Cocina de locos: a cuestas de una tortuga gigante ---------- */
const olla = (x, y, k, c, brew) => g(stroke(line([[-54, -44], [-70, -42], [-68, -26], [-52, -26]]), sh(c, .8), 8) + stroke(line([[54, -44], [70, -42], [68, -26], [52, -26]]), sh(c, .8), 8) + vol(blob([[-54, -58, .3], [54, -58, .3], [52, -10], [40, 0], [-40, 0], [-52, -10]]), c, { s: 9, r: 4 }) + vol(ell(0, -58, 57, 13), li(c, .6), { s: 3, r: 2 }) + flat(ell(0, -57, 48, 9.5), brew) + flat(ell(-16, -58, 9, 4), li(brew, 1.2)) + flat(ell(14, -56, 12, 4.5), li(brew, 1.2)) + flat(ell(30, -59, 5, 2.5), li(brew, 1.2)), `translate(${x} ${y}) scale(${k})`);
const tomate = (x, y, r, rot = 0) => g(vol(ell(0, 0, r, r * .9), '#f0503f', { s: r * .3, r: r * .14 }) + flat(starPath2(0, -r * .72, r * .5), '#4f9e4a'), `translate(${x} ${y}) rotate(${rot})`);
const starPath2 = (x, y, r) => poly([...Array(10)].map((_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .36 : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q * .7]; }));
export function cocina() {
  let s = grad('cs', [[0, '#7fd2c4'], [.55, '#d3f0cf'], [1, '#fff0bf']]) + flat(rrect(0, 0, W, H, 0), 'url(#cs)') + glow(700, 200, 260, '#fffbe0', .8);
  s += P.cloud(130, 128, .8, '#f6fff6') + P.cloud(842, 250, .6, '#f6fff6');
  s += flat(blob([[-60, 420, 0], [80, 330], [240, 372], [420, 312], [620, 368], [800, 320], [990, 390, 0], [990, 640, 0], [-60, 640, 0]]), '#a9dcae') + flat(blob([[-60, 470, 0], [160, 404], [400, 432], [660, 396], [990, 440, 0], [990, 640, 0], [-60, 640, 0]]), '#86c79a');
  // pueblo que espera su almuerzo
  for (const [x, y, k, c] of [[806, 338, .9, '#ef8a5c'], [848, 330, 1.1, '#e2574c'], [884, 344, .8, '#f2a65e'], [34, 372, .8, '#e2574c'], [70, 364, 1, '#ef8a5c']]) s += g(flat(rrect(-15, -24, 30, 26, 2), '#fff6e2') + flat(poly([[-20, -22], [0, -42], [20, -22]]), c) + flat(rrect(-4, -13, 8, 15, 2), '#8a6d86'), `translate(${x} ${y}) scale(${k})`);
  // caparazón y cabeza de la tortuga
  const shell = '#b9794b';
  s += g(((s0) => s0)((() => { let s = ''; s += vol(limb([[770, 560], [838, 530], [876, 470]], [120, 104, 100]), '#5fae9b', { s: 16, r: 7 });   s += vol(blob([[808, 430], [858, 402], [924, 420], [958, 474], [930, 520], [856, 528], [806, 490]]), '#5fae9b', { s: 14, r: 7 }) + eye(872, 456, 11, { iris: '#2f6b63' }) + stroke(line([[886, 492], [906, 498], [926, 490]]), '#2a5f57', 5) + flat(ell(848, 486, 14, 9), '#ff9f8a', .55) + stroke(line([[858, 434], [872, 430], [886, 436]]), '#2a5f57', 5); return s; })()), 'translate(-38 6)');
  s += vol('M-60 640C-40 470 200 408 430 408C660 408 800 480 830 640Z', shell, { s: 20, r: 8, inner: [[120, 560, 74], [276, 520, 84], [446, 506, 88], [616, 530, 80], [740, 590, 60]].map(([x, y, r]) => flat(poly([0, 1, 2, 3, 4, 5].map(i => [x + r * Math.cos(i * Math.PI / 3 + .1), y + r * .74 * Math.sin(i * Math.PI / 3 + .1)])), li(shell, 1), .5)).join('') });
  // cocina inclinada por el paso de la tortuga
  let k = '';
  k += vol(rrect(60, 446, 740, 30, 10), '#8a5a3c', { s: 6, r: 4 }) + [150, 270, 390, 510, 630, 730].map(x => stroke(`M${x} 450L${x} 472`, '#6a4029', 3)).join('');
  k += vol(rrect(84, 92, 20, 360, 6), '#fff1d6', { s: 5, r: 3, shc: '#b98a86' }) + vol(rrect(752, 92, 20, 360, 6), '#fff1d6', { s: 5, r: 3, shc: '#b98a86' });
  // muro de azulejos
  const tid = uid('t'); k += `<clipPath id="${tid}"><path d="${rrect(104, 236, 648, 216, 0)}"/></clipPath>` + flat(rrect(104, 236, 648, 216, 0), '#ffe2b4') + `<g clip-path="url(#${tid})">`; for (let i = 0; i < 17; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2) k += flat(rrect(104 + i * 40, 236 + j * 40, 38, 38, 5), '#ffd294'); k += '</g>';
  // barra con utensilios que se mecen
  k += stroke('M108 214L750 214', '#8a6d86', 8);
  for (const [x, t, r] of [[300, 'sarten', 13], [372, 'cuchara', 15], [420, 'sarten2', 12], [492, 'ajo', 14], [560, 'cuchara', 13]]) k += g(stroke('M0 0L0 12', '#6d5270', 4) + (t.startsWith('sarten') ? vol(rrect(-5, 10, 10, 44, 5), '#6d5270', { s: 2, r: 1 }) + vol(ell(0, 76, 27, 27), t === 'sarten' ? '#5b4a78' : '#e2574c', { s: 6, r: 4 }) + flat(ell(0, 76, 18, 18), '#2b1836', .28) : t === 'ajo' ? [18, 38, 58].map((y, i) => vol(ell(i % 2 ? 6 : -5, y, 12, 13), '#fff6ea', { s: 4, r: 2, shc: '#a79ccf' })).join('') : vol(rrect(-4, 10, 8, 50, 4), '#c98a4b', { s: 2, r: 1 }) + vol(ell(0, 70, 13, 16), '#c98a4b', { s: 4, r: 2 })), `translate(${x} 214) rotate(${r})`);
  // toldo
  k += vol(blob([[66, 118, .2], [96, 36, .2], [760, 36, .2], [790, 118, .2]]), '#e2574c', { s: 8, r: 5, inner: [0, 1, 2, 3, 4, 5].map(i => flat(poly([[126 + i * 122, 130], [146 + i * 110, 20], [200 + i * 110, 20], [186 + i * 122, 130]]), '#fff6e2')).join('') });
  k += [...Array(12)].map((_, i) => vol(blob([[66 + i * 60.4, 114, .1], [126 + i * 60.4, 114, .1], [122 + i * 60.4, 134], [96 + i * 60.4, 144], [70 + i * 60.4, 134]]), i % 2 ? '#fff6e2' : '#e2574c', { s: 4, r: 2, shc: '#a84a5a' })).join('');
  // mesón, cocina a leña y olla
  k += vol(rrect(392, 356, 318, 94, 10), '#45a89a', { s: 8, r: 4, inner: [0, 1, 2].map(i => flat(rrect(406 + i * 102, 378, 88, 60, 8), '#3a9487') + flat(ell(450 + i * 102, 386, 5), '#ffd98a')).join('') }) + vol(rrect(380, 340, 344, 24, 8), '#fff1d6', { s: 5, r: 3, shc: '#b98a86' });
  k += [462, 486, 510].map((x, i) => vol(blob([[x - 9, 342], [x - 11, 326], [x, 308 - (i % 2) * 6, .2], [x + 11, 326], [x + 9, 342]]), '#ffb03a', { s: 3, r: 2 }) + flat(blob([[x - 4, 340], [x - 5, 330], [x, 320, .3], [x + 5, 330], [x + 4, 340]]), '#fff3b8')).join('') + olla(486, 326, 1.06, '#e2574c', '#f7a83c');
  k += [[470, 236, 11], [492, 214, 15], [476, 190, 10]].map(([x, y, r]) => flat(ell(x, y, r), '#ffffff', .6)).join('');
  k += vol(rrect(596, 330, 92, 12, 5), '#c98a4b', { s: 3, r: 2 }) + tomate(624, 316, 17, -10) + tomate(660, 318, 15, 24);
  s += g(k, 'rotate(-3 430 460)');
  // comandas colgadas del hilo
  const L = [[70, 150], [250, 196], [446, 178], [640, 170], [836, 118]]; s += P.thread(L, 3.4, .9);
  // equipo
  s += put(ground(70) + A.pomelo({ bow: 1, head: O.gorroChef(14, -432, 1.06, -8) }), 196, 474, .8);
  s += put(ground(100) + A.boldo({ mug: 1, baby: 1, head: '', body: '' }) + O.gorroChef(0, -180, .42, 6), 388, 462, .9);
  s += put(ground(80) + A.ola({ mask: 0, bag: 0, stone: 0, head: O.gorroChef(8, -262, 1.0, 7), body: O.delantal([[-26, -148], [8, -140], [40, -148], [50, -92], [50, -44], [8, -28], [-46, -44], [-46, -92]], { c: '#e2574c', pocket: [4, -72] }) }), 660, 452, .86);
  // platos que casi se caen
  s += g([0, 1, 2, 3, 4].map(i => vol(ell(i % 2 ? 4 : -3, -i * 11, 42, 10), i % 2 ? '#fff6ea' : '#bfe9e4', { s: 4, r: 2, shc: '#8d86b5' })).join('') + tomate(4, -62, 14, 12), 'translate(752 244) rotate(9)');
  s += tomate(300, 500, 15, 40) + tomate(560, 492, 13, -30) + stroke(line([[318, 508], [336, 512]]), '#fff6e2', 4, .8) + stroke(line([[576, 500], [592, 504]]), '#fff6e2', 4, .8);
  s += g(vol(blob([[0, -17], [12, -2], [9, 12], [-9, 12], [-12, -2]]), '#fff6ea', { s: 4, r: 2, shc: '#a79ccf' }), 'translate(556 262) rotate(28)');
  for (const [x, y, r, ic] of [[136, 172, 6, 's'], [328, 190, -3, 'p'], [566, 176, -2, 't'], [736, 150, -8, 's']]) s += g(vol(rrect(-24, 0, 48, 56, 5), '#fffaf0', { s: 5, r: 2, shc: '#b9a3c9' }) + vol(rrect(-5, -9, 10, 18, 3), '#e2574c', { s: 2, r: 1 }) + (ic === 's' ? flat('M-15 24L15 24C15 36 8 41 0 41C-8 41 -15 36 -15 24Z', '#e2574c') + stroke('M-6 19L-6 14M4 19L4 13', '#e2574c', 3) : ic === 'p' ? flat(blob([[-14, 38, .4], [-14, 24], [0, 16], [14, 24], [14, 38, .4]]), '#c98a4b') : flat(ell(0, 30, 12, 11), '#f0503f') + flat(starPath2(0, 21, 7), '#4f9e4a')) + stroke('M-13 48L13 48', '#d5cbe6', 3), `translate(${x} ${y}) rotate(${r})`);
  return s;
}

/* ---------- 3. Defensa del castillo: arena contra la marea de sombras ---------- */
const sombra = (x, y, k, f = 1, v = 0) => g(vol(blob([[-58, 6], [-66, -26], [-50, -66], [-22, -84], [-14, -104, .3], [2, -90], [20, -110, .3], [28, -84], [52, -62], [62, -24], [54, 6], [30, 0], [12, 10], [-10, 0], [-34, 10]]), '#3a2163', { s: 12, r: 5, lic: '#8f6fd6' }) + flat(ell(-18, -48, 10, 13, -14), '#ffe98a') + flat(ell(22, -48, 10, 13, 14), '#ffe98a') + flat(ell(-20, -46, 4, 6), '#3a2163') + flat(ell(20, -46, 4, 6), '#3a2163') + (v ? stroke(line([[-16, -20], [-8, -26], [0, -20], [8, -26], [16, -20]], .3), '#ffe98a', 4) : flat(blob([[-16, -26, .4], [18, -26, .4], [8, -10], [-6, -10]]), '#ffe98a')), `translate(${x} ${y}) scale(${k * f} ${k})`);
export function castillo() {
  let s = grad('ks', [[0, '#6d4a9c'], [.38, '#e07a8b'], [.66, '#ffb67c'], [.8, '#ffe0a0']]) + flat(rrect(0, 0, W, H, 0), 'url(#ks)');
  s += glow(610, 352, 330, '#fff3c0', .85) + flat(ell(610, 352, 62), '#fff6d2');
  for (const [x, y, w] of [[120, 92, 210], [420, 60, 160], [690, 112, 230], [300, 150, 120], [820, 190, 130]]) s += flat(blob([[x - w / 2, y], [x - w * .2, y - 11], [x + w * .22, y - 8], [x + w / 2, y + 2], [x + w * .1, y + 9], [x - w * .3, y + 8]]), '#ffc9a0', .5);
  // mar oscuro que sube
  s += flat(rrect(-10, 352, 940, 260, 0), '#5b3f94') + [[366, 70], [384, 96], [402, 74], [420, 104]].map(([y, w]) => stroke(`M${610 - w / 2} ${y}L${610 + w / 2} ${y}`, '#ffe0a0', 6, .8)).join('') + [[430, 372, 90], [700, 384, 130], [820, 366, 80], [560, 404, 120], [760, 424, 150]].map(([x, y, w]) => stroke(line([[x, y], [x + w * .3, y - 4], [x + w * .65, y + 3], [x + w, y - 2]]), '#ffb99a', 4, .65)).join('');
  // arena
  s += flat(blob([[-60, 440, 0], [180, 410], [420, 430], [600, 486], [700, 640, 0], [-60, 640, 0]]), '#f6cd8c') + flat(blob([[-60, 520, 0], [240, 500], [470, 520], [620, 640, 0], [-60, 640, 0]]), '#eab773');
  // sombras
  s += sombra(858, 420, .7, -1, 1) + sombra(746, 440, .86, -1) + sombra(880, 528, 1.16, -1) + sombra(672, 530, 1.02, -1, 1);
  // olas de sombra
  s += vol(blob([[560, 640, 0], [566, 556], [610, 528], [644, 556], [690, 526], [736, 558], [790, 530], [842, 560], [890, 530], [980, 560, 0], [980, 640, 0]]), '#43277a', { s: 6, r: 6, lic: '#c7a5ff', ro: .8 });
  // castillo
  s += put(P.castillo({ flag: '#ff5f6d' }), 176, 470, 1.36);
  // almena delantera
  s += vol(rrect(-40, 470, 330, 60, 8), '#f1c27a', { s: 8, r: 5, inner: stroke('M-60 500L320 500', '#d9a05c', 3, .6) }) + [0, 1, 2, 3, 4].map(i => vol(rrect(-22 + i * 64, 450, 40, 28, 6), '#f1c27a', { s: 5, r: 3 })).join('');
  // equipo
  const km = .9, kt = 1.0;
  s += put(ground(90) + O.pala(92, -176, 16, 1.1, '#ffcf3f') + A.miga({ head: O.balde(2, -196, .98, '#2f9fd0', -5) }), 300, 512, km);
  s += put(ground(100) + A.trigo({ drop: 1, head: O.balde(1, -190, 1.08, '#ff6b5a', 4) }) + O.tapa(76, -64, 1.12), 496, 568, kt);
  // barrera de luz: el hilo entre los dos
  const a = at('miga', 300, 512, km), b = at('trigo', 496, 568, kt);
  s += P.thread(sag(a, b, 26), 3.4);
  s += stroke(line([[596, 330], [636, 420], [622, 520], [590, 580]]), '#fff0bd', 30, .22) + stroke(line([[596, 330], [636, 420], [622, 520], [590, 580]]), '#fff6d6', 12, .5) + stroke(line([[596, 330], [636, 420], [622, 520], [590, 580]]), '#ffffff', 4.5);
  s += P.thread([[574, 504], [606, 494], [630, 468]], 3) + [[650, 404, 14], [640, 470, 20], [606, 566, 12], [606, 344, 10]].map(([x, y, r]) => P.spark(x, y, r, '#fff6c8')).join('');
  // conchas, estrella de mar y balde
  s += vol(O.starPath(74, 566, 24, 13), '#ff8a6b', { s: 5, r: 3 }) + vol(blob([[190, 566], [204, 548], [222, 544], [240, 550], [250, 566], [220, 580]]), '#ffe6ee', { s: 4, r: 3, shc: '#c98aa8', inner: [200, 220, 240].map(x => stroke(`M220 582L${x} 546`, '#e79ab0', 2.4)).join('') });
  return s;
}

/* ---------- 4. Expedición submarina ---------- */
export function mar() {
  const R = rnd(21); let s = grad('ms', [[0, '#1aa3a6'], [.36, '#0d6b7a'], [1, '#062c3b']]) + flat(rrect(0, 0, W, H, 0), 'url(#ms)');
  for (const [x, w, op] of [[210, 120, .13], [420, 170, .12], [700, 110, .1]]) s += flat(poly([[x, -20], [x + w, -20], [x + w * .2 - 170, 620], [x - w * 1.3 - 170, 620]]), '#c9fff0', op);
  // ruinas lejanas
  s += flat(blob([[-60, 470, 0], [120, 420], [340, 450], [560, 410], [780, 440], [990, 400, 0], [990, 640, 0], [-60, 640, 0]]), '#0b4b5a');
  const col = (x, y, h, k, c, lit) => g(vol(rrect(-26, -h, 52, h, 4), c, { s: 10, r: 4, inner: [-13, 0, 13].map(q => stroke(`M${q} ${-h}L${q} 0`, sh(c, .8), 3, .6)).join('') }) + vol(rrect(-37, -h - 16, 74, 20, 5), c, { s: 4, r: 3 }) + vol(rrect(-37, -8, 74, 18, 5), c, { s: 4, r: 3 }) + (lit ? glow(0, -h * .55, 40, '#6ff0dc', .7) + stroke(ell(0, -h * .55, 10, 10), '#8ffbe6', 4) + stroke(`M0 ${-h * .55 - 20}L0 ${-h * .55 - 10}M0 ${-h * .55 + 10}L0 ${-h * .55 + 20}`, '#8ffbe6', 4) : ''), `translate(${x} ${y}) scale(${k})`);
  s += col(96, 476, 220, .8, '#1c7282', 0) + col(690, 470, 170, .74, '#1c7282', 1) + col(790, 466, 236, .8, '#1c7282', 0);
  // arco con el fragmento
  s += glow(848, 400, 120, '#ffe9a0', .6);
  // suelo
  s += flat(blob([[-60, 540, 0], [140, 506], [380, 526], [600, 500], [990, 520, 0], [990, 640, 0], [-60, 640, 0]]), '#0a3f4c');
  s += col(30, 584, 250, 1.1, '#2b8a94', 1) + col(884, 600, 130, 1.1, '#2b8a94', 0);
  // algas y corales
  const alga = (x, y, h, c, f = 1) => vol(limb([[x, y], [x + 12 * f, y - h * .35], [x - 8 * f, y - h * .7], [x + 10 * f, y - h]], [13, 15, 13, 4]), c, { s: 4, r: 2 });
  s += alga(130, 580, 170, '#2fa07c') + alga(156, 586, 120, '#3fb98c', -1) + alga(784, 590, 150, '#2fa07c') + alga(760, 592, 96, '#3fb98c', -1);
  const coral = (x, y, k, c) => g([[[0, 0], [-4, -30], [-26, -62]], [[0, 0], [2, -40], [4, -84]], [[0, -10], [16, -36], [32, -58]]].map(q => vol(limb(q, [18, 14, 13]), c, { s: 4, r: 3 })).join(''), `translate(${x} ${y}) scale(${k})`);
  s += coral(244, 590, .9, '#ff8f9a') + coral(690, 594, .8, '#ffb066') + coral(842, 596, .7, '#ff8f9a');
  // medusas
  for (const [x, y, k, c] of [[668, 150, 1, '#ff9fc4'], [842, 226, .7, '#b9c2ff'], [94, 190, .8, '#b9c2ff']]) s += g(glow(0, -6, 74, c, .5) + [-18, -6, 6, 18].map((q, i) => stroke(line([[q, 4], [q + (i % 2 ? 7 : -7), 26], [q + (i % 2 ? -4 : 5), 50]]), c, 5, .8)).join('') + vol(blob([[-34, 6, .4], [-30, -22], [0, -40], [30, -22], [34, 6, .4], [16, 1], [0, 8], [-16, 1]]), c, { s: 6, r: 4 }), `translate(${x} ${y}) scale(${k})`);
  // campana de buceo
  const br = '#e3a848';
  s += stroke('M452 -10L452 74', '#c98a2c', 11) + [6, 26, 46, 66].map(y => stroke(ell(452, y, 7, 11), '#8a5a1c', 4)).join('');
  s += glow(452, 214, 190, '#ffe9a0', .4) + vol(blob([[384, 278, .2], [388, 160], [420, 98], [452, 86], [484, 98], [516, 160], [520, 278, .2]]), br, { s: 13, r: 6 }) + vol(rrect(370, 270, 164, 24, 10), br, { s: 6, r: 4 }) + vol(ell(452, 184, 40, 40), '#b9791f', { s: 5, r: 3 }) + vol(ell(452, 184, 30, 30), '#fff0b0', { s: 6, r: 3, shc: '#e0912c' }) + put(A.lata({ glow: '#45d6c4' }), 452, 226, .3) + stroke(ell(452, 184, 30, 30), '#b9791f', 6) + stroke(line([[434, 172], [440, 164], [450, 160]]), '#fff', 5, .9);
  for (let i = 0; i < 9; i++) s += flat(ell(392 + i * 15, 282, 3), '#8a5a1c');
  // mangueras de luz
  const ko = .86, kn = .8, xo = 262, yo = 470, xn = 628, yn = 500;
  const ho = [[400, 294], [388, 334], [352, 330], [326, 254], [296, 184], [254, 164], [237, 190]], hn = [[506, 294], [518, 334], [550, 330], [570, 272], [596, 236], [624, 240], [628, 264]];
  s += stroke(line(ho), '#0a3f4c', 13) + stroke(line(hn), '#0a3f4c', 13) + P.thread(ho, 4.4) + P.thread(hn, 4.4);
  // Ola buceando
  const eo = O.escafandra(9, -222, 86, 80);
  s += g(put(eo.back + A.ola({ mask: 0, bag: 1, head: eo.front }), 0, 0, ko), `translate(${xo} ${yo}) rotate(-7)`);
  // Nube, sellada en su burbuja
  const bub = ell(0, -118, 156, 156);
  s += put(vol(rrect(-17, -296, 34, 26, 8), br, { s: 4, r: 3 }) + flat(bub, '#d5f6ff', .2) + A.nube({ mood: 'open' }) + flat(bub + ell(-9, -127, 150, 150), '#bfeeff', .45, 'fill-rule="evenodd"') + stroke(bub, '#f2fdff', 4.5, .9) + stroke(line([[-122, -150], [-102, -204], [-56, -240]]), '#fff', 13, .85) + flat(ell(-126, -112, 7, 9), '#fff', .85) + vol(rrect(-48, 24, 96, 17, 8), br, { s: 4, r: 3 }), xn, yn, kn);
  // burbujas y brillo
  for (let i = 0; i < 26; i++) { const x = 60 + R() * 800, y = 60 + R() * 470, r = 2 + R() * 7; s += stroke(ell(x, y, r), '#d5fff6', 1.8, .7) + flat(ell(x - r * .3, y - r * .3, r * .24), '#fff', .9); }
  // el fragmento
  s += put(vol(blob([[0, -34, .2], [24, -10, .3], [14, 26, .2], [-12, 34, .2], [-24, 4, .3]]), '#3fd3d0', { s: 8, r: 4 }) + stroke(blob([[0, -34, .2], [24, -10, .3], [14, 26, .2], [-12, 34, .2], [-24, 4, .3]]), '#fffbe8', 4), 850, 400, 1, 1, 10) + P.spark(884, 366, 13) + P.spark(818, 428, 9);
  return s;
}

/* ---------- 5. Cordada de montaña ---------- */
export function cumbre() {
  const R = rnd(5); let s = grad('us', [[0, '#5b6fc4'], [.42, '#c6a5d8'], [.72, '#ffc9a8'], [1, '#ffe7c2']]) + flat(rrect(0, 0, W, H, 0), 'url(#us)') + glow(180, 400, 340, '#fff1c8', .9) + flat(ell(180, 396, 48), '#fff8dc');
  s += put(flat(blob([[-260, 0, 0], [-120, -130, .4], [-60, -110, .4], [20, -250, .3], [80, -150, .4], [130, -170, .4], [280, 0, 0]]), '#c9a9d6'), 330, 520, .9) + put(flat(blob([[-260, 0, 0], [-120, -130, .4], [-60, -110, .4], [20, -250, .3], [80, -150, .4], [130, -170, .4], [280, 0, 0]]), '#b795cc'), 90, 560, .8);
  s += flat(blob([[-40, 540], [60, 508], [190, 526], [320, 500], [460, 530], [560, 640, 0], [-40, 640, 0]]), '#fff3e6', .75);
  // pared de roca y nieve
  s += put(P.pico(1.5, '#fff8f0', '#a9a3dc'), 800, 620, 1.12);
  const rock = '#7d78b8';
  s += vol(blob([[980, 214, 0], [884, 262, .4], [690, 268, .4], [664, 330, .4], [648, 424, .4], [440, 432, .4], [414, 490, .4], [398, 566, .4], [160, 580, .4], [120, 660, 0], [980, 660, 0]]), rock, { s: 26, r: 8, lic: '#c9c4f2' });
  const facet = (p, c, op = 1) => flat(poly(p), c, op);
  s += facet([[760, 300], [860, 282], [980, 330], [980, 470], [820, 440]], '#6a64a6') + facet([[560, 470], [690, 440], [760, 540], [660, 620], [540, 580]], '#6a64a6', .8) + facet([[800, 500], [900, 480], [980, 540], [960, 660], [800, 640]], '#6a64a6', .7) + facet([[430, 590], [500, 560], [540, 640], [430, 650]], '#6a64a6', .7);
  const ledge = (pts) => vol(blob(pts), '#ffffff', { s: 9, r: 4, shc: '#93a3e6' });
  s += ledge([[664, 280], [694, 250], [770, 240], [850, 242], [930, 226], [990, 204, 0], [990, 250, 0], [930, 268], [884, 290], [840, 276], [790, 292], [740, 278], [700, 296]]);
  s += ledge([[404, 446], [440, 416], [520, 406], [600, 408], [660, 416], [684, 436], [640, 446], [600, 442], [560, 466], [520, 446], [470, 464]]);
  s += ledge([[132, 596], [164, 564], [250, 552], [340, 552], [404, 560], [430, 580], [384, 592], [340, 586], [290, 604], [230, 590], [176, 606]]);
  for (const [x, y, h] of [[480, 460, 34], [534, 460, 46], [580, 452, 28], [716, 292, 36], [792, 288, 44], [850, 278, 28]]) s += vol(poly([[x - 7, y - 4], [x + 7, y - 4], [x + 1, y + h]]), '#cfe9ff', { s: 3, r: 2 });
  s += vol(limb([[676, 360], [716, 374]], [9, 9]), '#c3cbdf', { s: 3, r: 2 }) + stroke(ell(676, 366, 10, 12), '#e3a848', 5);
  for (let i = 0; i < 40; i++) s += flat(ell(R() * W, R() * H, 1.4 + R() * 3), '#ffffff', .5 + R() * .5);
  // cordada: Miga arriba, Cielo al medio, Ají abajo
  const km = .74, kc = .66, ka = .68, M = [806, 256], C = [546, 424], J = [262, 572];
  const rope = pts => { const d = line(pts); return stroke(d, '#ffe9a3', 22, .35) + stroke(d, '#9c6a2a', 9.5) + stroke(d, '#fff3cf', 6) + stroke(d, '#dba94e', 6, .95, 'stroke-dasharray="3 9"'); };
  // Ají clava, Cielo se abraza a la pared, Miga tira desde arriba
  s += put(ground(80) + A.aji({ crest: 1, body: O.cuerdaCintura(2, -92, 96), head: O.bufanda(2, -138, 74, '#ffcf3f', -1) }), J[0], J[1], ka);
  s += put(ground(110) + A.cielo({ mood: 'happy', cap: 0, pack: 1, drop: 1, head: O.chullo(0, -336, 128, 62, '#ff7a5c', '#fff3d6'), body: '' }), C[0], C[1], kc);
  s += put(ground(90) + A.miga({ head: O.chullo(0, -190, 132, 50, '#45a89a', '#fff3d6'), body: O.cuerdaCintura(0, -58, 88) }), M[0], M[1], km);
  s += rope([[J[0] + 10, J[1] - 60], [352, 522], [430, 398], [C[0] - 2, C[1] - 58]]) + rope([[C[0] + 2, C[1] - 58], [628, 372], [706, 232], [M[0] - 4, M[1] - 38]]);
  return s;
}
