import { vol, flat, stroke, g, ell, blob, line, poly, limb, rrect, cloudy, furry, shine, sh, li, mix, uid, INK, pin } from './core.mjs';

export const FRAG = ['#ff9a4d', '#ff5f6d', '#ffd154', '#3fd3d0', '#b9c2ff'];
const HEART = 'M0 82C-30 52 -108 10 -108 -44C-108 -86 -78 -106 -48 -106C-24 -106 -8 -94 0 -74C8 -94 24 -106 48 -106C78 -106 108 -86 108 -44C108 10 30 52 0 82Z';
const RAY = [ // grietas desde el centro
  [[4, -18], [-9, -44], [5, -60], [0, -150]],
  [[4, -18], [40, -32], [60, -16], [170, -52]],
  [[4, -18], [28, 10], [20, 32], [90, 130]],
  [[4, -18], [-20, 12], [-14, 34], [-80, 130]],
  [[4, -18], [-38, -30], [-60, -10], [-170, -36]],
];
/** Corazón de Cooperium en 5 fragmentos. open = separación, on = cuáles ya están. */
export function heart({ open = 10, on = [1, 1, 1, 1, 1], glow = 1 } = {}) {
  let s = '';
  if (glow) { const r = uid('h'); s += `<radialGradient id="${r}"><stop offset="0" stop-color="#fff9dc" stop-opacity=".95"/><stop offset=".42" stop-color="#fff0b8" stop-opacity=".5"/><stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/></radialGradient>` + flat(ell(0, -20, 230), `url(#${r})`); }
  const hid = uid('H'); s += `<clipPath id="${hid}"><path d="${HEART}"/></clipPath>`;
  const far = [[230, -210], [230, 200], [0, 240], [-230, 200], [-230, -210]];
  const dir = [[.62, -.7], [.95, .5], [0, 1.15], [-.95, .5], [-.62, -.7]], rot = [5, 4, -3, -5, -4];
  for (let i = 0; i < 5; i++) {
    const a = RAY[i], b = RAY[(i + 1) % 5], c = uid('f'), col = on[i] ? FRAG[i] : '#8b7fa8';
    const pts = [...a, far[i], ...[...b].reverse()];
    s += g(`<clipPath id="${c}"><path d="${poly(pts)}"/></clipPath><g clip-path="url(#${c})">${vol(HEART, col, { s: 13, r: 6, inner: flat(ell(-52, -62, 26, 17, -32), '#fff', .5) })}<g clip-path="url(#${hid})">${stroke(poly(pts), '#fffbe8', 8, .95)}</g></g>`, `translate(${(dir[i][0] * open).toFixed(1)} ${(dir[i][1] * open).toFixed(1)}) rotate(${(rot[i] * open / 12).toFixed(1)} ${dir[i][0] * 60} ${dir[i][1] * 60 - 20})`);
  }
  return s;
}
/** El corazón antes de romperse. */
export const corazonEntero = () => { const r = uid('h'); return `<radialGradient id="${r}"><stop offset="0" stop-color="#fff9dc" stop-opacity=".95"/><stop offset=".42" stop-color="#fff0b8" stop-opacity=".5"/><stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/></radialGradient>` + flat(ell(0, -20, 230), `url(#${r})`) + vol(HEART, '#ff6b6f', { s: 18, r: 8, inner: flat(ell(-52, -62, 28, 18, -32), '#fff', .55) + flat(ell(30, 10, 90, 60), '#ff9a4d', .35) }) + stroke(HEART, '#fffbe8', 7, .95); };
/** Hilo de luz que pasa por los broches. */
export const thread = (pts, w = 5, k = 1) => { const d = line(pts, k); return stroke(d, '#ffe9a3', w * 4.6, .2) + stroke(d, '#fff0bd', w * 2.4, .42) + stroke(d, '#fffdf0', w); };
export const spark = (x, y, r = 8, c = '#fff8d8', op = 1) => flat(`M${x} ${y - r}C${x + r * .16} ${y - r * .16} ${x + r * .16} ${y - r * .16} ${x + r} ${y}C${x + r * .16} ${y + r * .16} ${x + r * .16} ${y + r * .16} ${x} ${y + r}C${x - r * .16} ${y + r * .16} ${x - r * .16} ${y + r * .16} ${x - r} ${y}C${x - r * .16} ${y - r * .16} ${x - r * .16} ${y - r * .16} ${x} ${y - r}Z`, c, op);
export const cloud = (x, y, k = 1, c = '#ffffff', op = 1) => g(vol(blob([[-88, 14], [-96, -8], [-70, -24], [-52, -22], [-40, -50], [-6, -58], [22, -44], [30, -28], [54, -38], [82, -20], [84, 4], [70, 14]]), c, { s: 9, r: 4, so: .35, g: .5 }), `translate(${x} ${y}) scale(${k})${op < 1 ? '' : ''}`) ;
export function grass(x, y, k, c) { return g(flat('M-14 0C-13 -12 -18 -20 -25 -26C-13 -22 -7 -14 -6 -4C-6 -20 -3 -32 4 -42C5 -26 5 -14 5 -4C8 -14 15 -20 24 -22C16 -14 13 -8 13 0Z', c), `translate(${x} ${y}) scale(${k})`); }

/* La Cafetera: la nave es una cafetera de cocina */
export function cafetera({ flame = 1, face = 0 } = {}) {
  const m = '#dfe4f1', cu = '#e88a4c'; let s = '';
  if (flame) s += vol(blob([[-30, 4], [-22, 40], [-34, 62, .3], [-12, 60], [0, 104, .3], [12, 60], [34, 62, .3], [22, 40], [30, 4]]), '#ffb03a', { s: 8, r: 4 }) + flat(blob([[-15, 4], [-10, 34], [0, 66, .3], [10, 34], [15, 4]]), '#fff3b8');
  s += vol(blob([[-46, -18], [-84, 14], [-92, 40, .3], [-52, 22], [-36, 6]]), cu, { s: 6 }) + vol(blob([[46, -18], [84, 14], [92, 40, .3], [52, 22], [36, 6]]), cu, { s: 6 });
  // base facetada
  s += vol('M-46 -74L46 -74L60 0C40 10 -40 10 -60 0Z', m, { s: 11, r: 4, shc: '#6f74a8', inner: flat('M-16 -76L16 -76L20 12L-20 12Z', '#ffffff', .55) });
  s += vol(rrect(-50, -90, 100, 20, 8), cu, { s: 5, r: 3 });
  // cuerpo superior
  s += vol('M-44 -90L44 -90L62 -176C40 -184 -40 -184 -62 -176Z', m, { s: 11, r: 4, shc: '#6f74a8', inner: flat('M-15 -90L15 -90L20 -190L-20 -190Z', '#ffffff', .55) });
  s += vol(blob([[-58, -168, .4], [-94, -178, .3], [-72, -150], [-54, -140, .4]]), m, { s: 5, r: 3, shc: '#6f74a8' });
  // asa
  s += stroke(line([[56, -166], [100, -170], [104, -120], [78, -92]]), '#3c2a52', 17) + stroke(line([[56, -169], [98, -173], [101, -122]]), '#6b4f8c', 5);
  // tapa
  s += vol('M-62 -178C-52 -206 -26 -222 0 -222C26 -222 52 -206 62 -178C40 -170 -40 -170 -62 -178Z', m, { s: 9, r: 4, shc: '#6f74a8' }) + vol(ell(0, -229, 13, 12), '#3c2a52', { s: 5, r: 3 });
  // ventana
  s += vol(ell(0, -132, 29, 29), cu, { s: 5, r: 3 }) + vol(ell(0, -132, 20, 20), '#5fd0ea', { s: 6, r: 3, shc: '#1d5f9a' }) + stroke('M-10 -138L-2 -146', '#fff', 5, .9);
  return s;
}
/* Tortuga gigante con la cocina a cuestas */
export function tortuga({ mood = 'shut' } = {}) {
  const c = '#5fae9b', shell = '#b9794b'; let s = '';
  s += vol(limb([[-150, -40], [-190, -30], [-206, -16]], [22, 14, 5]), c, { s: 5 });
  for (const x of [-104, 96]) s += vol(blob([[x - 32, -56], [x + 32, -56], [x + 34, -8], [x + 26, 2], [x - 26, 2], [x - 34, -8]]), sh(c, .5), { s: 9 }) + [-18, 0, 18].map(k => flat(ell(x + k, -1, 7, 5), '#e9f3d8')).join('');
  s += vol(limb([[120, -70], [168, -84], [196, -126]], [62, 52, 56]), c, { s: 9 });
  s += vol(blob([[172, -160], [206, -168], [240, -148], [246, -118], [228, -98], [194, -96], [168, -112]]), c, { s: 9, inner: blush2(196, -114, 10) });
  s += (mood === 'shut' ? stroke(line([[202, -134], [212, -129], [222, -134]]), INK, 5) : flat(ell(213, -134, 6, 8), INK)) + stroke(line([[220, -112], [232, -110], [240, -117]]), '#2f6b63', 4);
  s += vol('M-158 -48C-156 -120 -92 -168 -8 -168C76 -168 138 -120 142 -48C100 -32 -116 -32 -158 -48Z', shell, { s: 16, r: 6, inner: [[-92, -92, 34], [-14, -112, 40], [66, -92, 34]].map(([x, y, r]) => flat(poly([0, 1, 2, 3, 4, 5].map(i => [x + r * Math.cos(i * Math.PI / 3), y + r * .8 * Math.sin(i * Math.PI / 3)])), li(shell, .9), .6)).join('') });
  s += vol(rrect(-164, -58, 312, 20, 10), sh(shell, .6), { s: 5, r: 3 });
  // cocina
  s += vol(rrect(-74, -254, 128, 96, 8), '#fff1d6', { s: 10, r: 4, shc: '#b98a86' }) + vol(rrect(-58, -232, 44, 40, 6), '#7fd3e6', { s: 6, r: 3 }) + stroke('M-36 -232L-36 -192M-58 -212L-14 -212', '#fff1d6', 4);
  s += vol(rrect(6, -222, 34, 64, 6), '#e2574c', { s: 5, r: 3 }) + flat(ell(33, -190, 3), '#ffd36b');
  s += vol(poly([[-92, -248], [-60, -300], [40, -300], [72, -248]]), '#e2574c', { s: 10, r: 4, inner: [-52, -12, 28].map(x => flat(poly([[x - 8, -240], [x + 2, -304], [x + 18, -304], [x + 16, -240]]), '#fff1d6', .9)).join('') });
  s += vol(rrect(12, -340, 22, 48, 5), '#8a6d86', { s: 5, r: 3 }) + vol(rrect(7, -346, 32, 11, 5), '#6d5270', { s: 3, r: 2 });
  return s;
}
const blush2 = (x, y, r) => flat(ell(x, y, r, r * .6), '#ff9f8a', .55);
/* Castillo de arena */
export function castillo({ flag = '#e8382f' } = {}) {
  const c = '#f1c27a'; let s = '';
  const tower = (x, y, w, h, k = 3) => {
    let t = vol(poly([[x - w / 2, y], [x - w * .42, y - h], [x + w * .42, y - h], [x + w / 2, y]]), c, { s: 9, r: 4, inner: [0, 1, 2, 3, 4].map(i => stroke(`M${x - w} ${y - h + 22 + i * 26}L${x + w} ${y - h + 22 + i * 26}`, sh(c, .7), 2.6, .5)).join('') });
    const tw = w * 1.02, n = k, bw = tw / (n * 2 - 1);
    t += vol(rrect(x - tw / 2, y - h - 12, tw, 18, 4), c, { s: 4, r: 3 });
    for (let i = 0; i < n; i++) t += vol(rrect(x - tw / 2 + i * bw * 2, y - h - 28, bw, 20, 3), c, { s: 4, r: 3 });
    return t;
  };
  s += tower(0, 0, 92, 196, 4) + stroke('M0 -222L0 -290', '#8a5a3c', 6) + vol(blob([[3, -288, .4], [28, -294], [56, -282, .4], [30, -272], [3, -262, .4]]), flag, { s: 4, r: 2 });
  s += tower(-96, 0, 70, 132) + tower(96, 0, 70, 146);
  s += vol(rrect(-132, -66, 264, 70, 6), c, { s: 10, r: 4, inner: [0, 1].map(i => stroke(`M-140 ${-46 + i * 24}L140 ${-46 + i * 24}`, sh(c, .7), 2.6, .5)).join('') });
  for (let i = 0; i < 7; i++) s += vol(rrect(-128 + i * 38.6, -82, 24, 20, 4), c, { s: 4, r: 3 });
  s += vol('M-26 6L-26 -30C-26 -50 26 -50 26 -30L26 6Z', '#8a5a3c', { s: 6, r: 3, inner: stroke('M-9 -50L-9 10M9 -50L9 10', '#6a3f2a', 2.6) });
  s += flat(ell(-96, -84, 8, 12), '#8f5b3f') + flat(ell(96, -92, 8, 12), '#8f5b3f') + flat(ell(0, -140, 11, 16), '#8f5b3f');
  for (const [x, y] of [[-58, -26], [62, -30], [-104, -20]]) s += vol(blob([[x, y - 12], [x + 12, y - 4], [x + 9, y + 9], [x - 9, y + 9], [x - 12, y - 4]]), '#ffe6ee', { s: 3, r: 2, inner: [-6, 0, 6].map(k => stroke(`M${x} ${y + 10}L${x + k} ${y - 10}`, '#e79ab0', 1.8)).join('') });
  return s;
}
export function pico(k = 1, snow = '#ffffff', rock = '#8f9fd2') { // cumbre nevada
  const m = blob([[-210, 0, 0], [-128, -120, .5], [-86, -150, .5], [-6, -304, .35], [58, -196, .5], [92, -176, .5], [212, 0, 0]]);
  return g(vol(m, rock, { s: 34, r: 7, inner: flat(poly([[-230, -340], [240, -340], [96, -170], [70, -196], [48, -150], [22, -190], [-4, -138], [-30, -184], [-54, -140], [-88, -168], [-140, -100], [-230, -100]]), snow) }), `scale(${k})`);
}
