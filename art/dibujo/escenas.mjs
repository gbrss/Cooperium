// Láminas de la historia, 1200 x 900. Lo importante va al centro: en el celular se recortan los lados.
import { vol, flat, stroke, g, ell, blob, line, poly, limb, rrect, cloudy, sh, li, uid, ground, INK } from './core.mjs';
import * as A from './cast.mjs';
import * as P from './props.mjs';
import * as N from './nave.mjs';
import { casco } from './cascos.mjs';
import { capas } from './core.mjs';
import { PIN } from './worlds.mjs';
import { flor } from './portada.mjs';
import * as K from './cocina.mjs';
const W = 1200, H = 900, luz = N.luz;
const grad = (id, stops) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`).join('')}</linearGradient>`;
const lleno = c => `<path d="M0 0H${W}V${H}H0Z" fill="${c}"/>`;
const azar = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const estrellas = (n, s, y = H, op = 1) => { const R = azar(s); let o = ''; for (let i = 0; i < n; i++) o += flat(ell(R() * W, R() * y, .9 + R() * 2.1), '#fff4d6', (.35 + R() * .6) * op); for (let i = 0; i < n / 14; i++) o += P.spark(R() * W, R() * y, 6 + R() * 7, '#fff8d8', .9 * op); return o; };
const pon = (s, x, y, k = 1, f = 1, r = 0) => g(s, `translate(${x} ${y})${r ? ` rotate(${r})` : ''} scale(${k * f} ${k})`);
const pin = (n, x, y, k, f = 1) => [x + PIN[n][0] * k * f, y + PIN[n][1] * k];
const colgado = (a, b, d = 30) => [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + d], b];
/** Personaje con su casco puesto. */
export const conCasco = (n, o = {}, tipo = 'burbuja') => { const c = capas(A.CAST[n]({ ...(n === 'aji' ? { pico: '#f08a4b' } : {}), ...o })), k = casco(n, tipo); return k.atras + (c.fondo || '') + (c.plegada || '') + (c.piernaI || '') + (c.piernaD || '') + c.frente + k.frente + c.encima; };

const EQUIPO = [['ola', 926, 742, .74], ['cielo', 746, 738, .8], ['pomelo', 330, 742, .78], ['aji', 470, 744, .74], ['nube', 868, 852, .8], ['trigo', 690, 856, .78], ['boldo', 338, 854, .8], ['miga', 512, 862, .82]];
const cadena = ['boldo', 'miga', 'trigo', 'nube'];
/** El valle de Cooperium. */
function valle({ noche = 0, corazon = null, caras = {}, hilo = 1, humo = 0, extra = '' } = {}) {
  let s = noche ? grad('vc', [[0, '#120a30'], [.45, '#33206a'], [.72, '#7c4a9c'], [.9, '#f0a08c']]) + lleno('url(#vc)') + estrellas(110, 11, 560)
    : grad('vc', [[0, '#1f8fa8'], [.36, '#6cc9c6'], [.66, '#ffe6a8'], [.8, '#ffcf96']]) + lleno('url(#vc)');
  if (!noche) { let r = ''; for (let i = 0; i < 18; i++) { const a = i * 20 * Math.PI / 180, b = (i * 20 + 9) * Math.PI / 180; r += `M600 290L${600 + 1200 * Math.cos(a)} ${290 + 1200 * Math.sin(a)}L${600 + 1200 * Math.cos(b)} ${290 + 1200 * Math.sin(b)}Z`; } s += flat(r, '#fffbe0', .13); }
  s += luz(600, 290, 430, noche ? '#ffd9a0' : '#fff6cc', noche ? .35 : .95);
  const nc = noche ? ['#54408a', '#463578', '#4a3a80'] : ['#eafaf4', '#fff6dc', '#f6fff9']; s += P.cloud(170, 250, 1, nc[0]) + P.cloud(1050, 330, .86, nc[1]) + P.cloud(300, 130, .5, nc[2]) + P.cloud(880, 120, .56, nc[2]);
  s += pon(P.pico(1, noche ? '#cfc6f5' : '#ffffff', noche ? '#5a4c96' : '#9fb0e0'), 1000, 640, 1.06) + pon(P.pico(1, noche ? '#b9aeea' : '#fffdf6', noche ? '#6a5aa6' : '#b8c3ec'), 830, 646, .6);
  s += flat(blob([[-20, 596, 0], [300, 590], [700, 598], [1220, 590, 0], [1220, 760, 0], [-20, 760, 0]]), noche ? '#2c4a86' : '#3cb9bd') + stroke(line([[0, 614], [200, 610], [420, 616], [640, 611]]), noche ? '#7d93d8' : '#c8f4ea', 5, .7);
  s += flat(blob([[-40, 640, 0], [80, 612], [240, 604], [390, 640], [450, 780, 0], [-40, 780, 0]]), noche ? '#a5788f' : '#f6d08c') + pon(P.castillo(), 190, 630, .8);
  s += flat(blob([[430, 700, 0], [520, 646], [640, 636], [800, 646], [960, 700, 0]]), noche ? '#3f6f7c' : '#7cc58a') + pon(P.tortuga(), 600, 648, .42);
  if (humo) s += [[600, 480, 14], [612, 452, 20], [598, 416, 27], [622, 374, 34]].map(([x, y, r]) => flat(ell(x + 14, y, r), '#fff6ea', .8)).join('');
  if (corazon) s += pon(corazon === 1 ? P.corazonEntero() : P.heart(corazon), 600, 292, 1);
  s += vol(blob([[-60, 730, 0], [180, 676], [600, 648], [980, 668], [1260, 720, 0], [1260, 1000, 0], [-60, 1000, 0]]), noche ? '#2b6a66' : '#3f9c74', { s: 10, r: 9, lic: noche ? '#6fc0a0' : '#a6e07c', ro: .9 }) + flat(blob([[-60, 830, 0], [300, 790], [700, 800], [1260, 772, 0], [1260, 1000, 0], [-60, 1000, 0]]), noche ? '#1f5658' : '#2f8468', .75);
  for (const [x, y, k] of [[90, 712, .9], [1110, 712, .9], [620, 664, .7], [140, 880, 1.3], [1060, 868, 1.3]]) s += P.grass(x, y, k, noche ? '#3f8f7c' : '#7ccf7f');
  for (const [x, y, c] of [[80, 800, '#ffd154'], [600, 884, '#fff3d6'], [1130, 820, '#ff9ab0'], [214, 868, '#fff3d6']]) s += flor(x, y, c);
  s += extra;
  for (const [n, x, y, k] of EQUIPO) s += pon(ground(96) + A.CAST[n](caras[n] ? { mood: caras[n] } : {}), x, y, k);
  if (hilo) { const p = cadena.map(n => { const e = EQUIPO.find(q => q[0] === n); return pin(n, e[1], e[2], e[3]); }), q = ['pomelo', 'aji', 'cielo', 'ola'].map(n => { const e = EQUIPO.find(q => q[0] === n); return pin(n, e[1], e[2], e[3]); }); for (let i = 0; i < 3; i++) s += P.thread(colgado(p[i], p[i + 1], 24), 3.2); if (hilo > 1) for (let i = 0; i < 3; i++) s += P.thread(colgado(q[i], q[i + 1], 26), 2.6); }
  return s;
}
const espacio = (a, b, seed = 3) => grad('ec', [[0, a], [1, b]]) + lleno('url(#ec)') + luz(300, 700, 520, '#ff8fb0', .16) + luz(960, 200, 480, '#45d6c4', .14) + estrellas(150, seed);
const interior = (t = '#4a3576') => { let s = grad('ic', [[0, '#5c458c'], [1, t]]) + lleno('url(#ic)'); for (let i = 0; i < 13; i++) s += flat(poly([[i * 110 - 20, 0], [i * 110 + 34, 0], [i * 110 + 26, 760], [i * 110 - 28, 760]]), i % 2 ? '#ffffff' : '#1b0f33', i % 2 ? .045 : .08); return s; };
const suelo = y => flat(rrect(-10, y, W + 20, 400, 0), '#2a1a45') + flat(rrect(-10, y - 5, W + 20, 13, 0), '#e88a4c') + flat(rrect(-10, y - 5, W + 20, 5, 0), '#ffc08d') + [...Array(18)].map((_, i) => flat(ell(40 + i * 68, y + 34, 4), '#5a4286')).join('');
const cano = (pts, w = 30) => vol(limb(pts, pts.map(() => w), { cap0: 0, cap1: 0 }), '#e88a4c', { s: 8, r: 5 });
const union = (x, y, r = 0) => g(vol(rrect(-26, -12, 52, 24, 6), '#ffb27a', { s: 5, r: 3 }), `translate(${x} ${y}) rotate(${r})`);
const ojoDeBuey = (x, y, r, dentro) => { const c = uid('ob'); return vol(ell(x, y, r + 20), '#e88a4c', { s: 9, r: 6 }) + `<clipPath id="${c}"><path d="${ell(x, y, r)}"/></clipPath>` + flat(ell(x, y, r), '#170b33') + `<g clip-path="url(#${c})">${dentro}</g>` + stroke(ell(x, y, r), '#a4552a', 5, .6) + Array.from({ length: 10 }, (_, i) => { const t = i * Math.PI / 5; return flat(ell(x + Math.cos(t) * (r + 10), y + Math.sin(t) * (r + 10), 4), '#a4552a'); }).join(''); };

/* ---------- capítulo 2 ---------- */
const chef = (n, o = {}) => A.CAST[n]({ ...o, head: K.gorro(n) });
const pone = (L, x = '') => L.map(([n, a, b, k, f = 1, m]) => pon(ground(96) + chef(n, m ? { mood: m } : {}), a, b, k, f)).join('') + x;
/** Un rincón de la cocina de verdad, de cerca. */
const rincon = (x, y, k, cielo = '#8fe0d2') => g(flat(rrect(700, 230, 250, 200, 0), cielo) + `<clipPath id="rc"><path clip-rule="evenodd" d="M-60 0H1260V1420H-60ZM742 242V426H902V242Z"/></clipPath><g clip-path="url(#rc)">${K.cocina()}</g>` + K.frenteC(), `scale(${k}) translate(${-x} ${-y})`);
const campo = (a = ['#4fb8c9', '#a9e4d0', '#fff0bf'], c = ['#a9dcae', '#7cc58a', '#58ad78']) => grad('cp', a.map((q, i) => [i / 2, q])) + lleno('url(#cp)') + luz(920, 210, 380, '#fffbe0', .8) + P.cloud(180, 170, 1.1, '#f6fff6') + P.cloud(1040, 300, .8, '#f6fff6') + P.cloud(560, 110, .6, '#f6fff6')
  + flat(blob([[-20, 560, 0], [200, 480], [460, 540], [720, 470], [980, 530], [1220, 480, 0], [1220, 920, 0], [-20, 920, 0]]), c[0]) + flat(blob([[-20, 660, 0], [260, 600], [600, 650], [900, 600], [1220, 640, 0], [1220, 920, 0], [-20, 920, 0]]), c[1]) + vol(blob([[-60, 800, 0], [300, 760], [700, 776], [1260, 750, 0], [1260, 1000, 0], [-60, 1000, 0]]), c[2], { s: 10, r: 9, lic: '#c4f08c', ro: .9 });
const vecino = (i, x, y, k = 1, f = 1) => pon(ground(60) + K.VECINOS[i](), x, y, k, f);

export const ESCENAS = {
  valle: () => valle({ corazon: 1, hilo: 2, caras: { cielo: 'happy', miga: 'happy', ola: 'open', nube: 'happy', trigo: 'happy' } }),
  quiebre: () => {
    const F = P.FRAG, D = [[-330, -170, 0], [-150, -250, 1], [60, -262, 2], [300, -190, 3], [420, -20, 4]]; let x = '';
    for (const [dx, dy, i] of D) { const a = [600 + dx * .16, 292 + dy * .16], b = [600 + dx, 292 + dy]; x += flat(limb([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 14], b], [6, 22, 40]), F[i], .5) + flat(limb([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 14], b], [2, 9, 18]), '#fff8dc', .8) + luz(b[0], b[1], 80, F[i], .8) + g(vol(blob([[-8, -36, .3], [22, -30, .4], [34, -4, .5], [20, 22, .2], [2, 34, .2], [-26, 10, .3], [-30, -18, .3]]), F[i], { s: 8, r: 4 }) + stroke(blob([[-8, -36, .3], [22, -30, .4], [34, -4, .5], [20, 22, .2], [2, 34, .2], [-26, 10, .3], [-30, -18, .3]]), '#fffbe8', 4), `translate(${b[0]} ${b[1]}) rotate(${i * 40 - 60})`); }
    return valle({ noche: 1, hilo: 0, caras: { miga: 'scared', trigo: 'scared', aji: 'scared', ola: 'scared', nube: 'scared', pomelo: 'scared', boldo: 'scared' }, extra: '' }) + g(luz(600, 292, 230, '#fff3c0', .9) + P.spark(600, 292, 92, '#fffbe6') + P.spark(556, 326, 34) + P.spark(652, 262, 30), '') + x;
  },
  plan: () => {
    let s = grad('vc', [[0, '#120a30'], [.55, '#3a2470'], [1, '#7c4a9c']]) + lleno('url(#vc)') + estrellas(120, 5, 620) + luz(420, 420, 420, '#ffd9a0', .28);
    s += vol(blob([[-60, 720, 0], [220, 664], [600, 650], [980, 660], [1260, 706, 0], [1260, 1000, 0], [-60, 1000, 0]]), '#2b6a66', { s: 10, r: 9, lic: '#6fc0a0', ro: .9 }) + P.grass(120, 720, 1.1, '#3f8f7c') + P.grass(1100, 716, 1, '#3f8f7c') + P.grass(660, 670, .8, '#3f8f7c');
    s += pon(ground(120) + P.cafetera({ flame: 0 }), 408, 742, 2.15);
    // pizarra de Nube: el plan, en tres trazos
    s += vol(limb([[772, 730], [800, 420]], [16, 14]), '#8a5a3c', { s: 4, r: 3 }) + vol(limb([[1028, 730], [1000, 420]], [16, 14]), '#8a5a3c', { s: 4, r: 3 }) + g(vol(rrect(-160, -112, 320, 224, 14), '#c98a4b', { s: 8, r: 5 }) + flat(rrect(-144, -96, 288, 192, 7), '#24463f') + stroke(line([[-108, 60], [-70, 10], [-20, -8], [30, -30], [62, -38]]), '#fff8ec', 5, .9, 'stroke-dasharray="14 11"') + stroke(ell(92, -46, 32, 32), '#ffd154', 5) + stroke(line([[78, -50], [88, -64], [106, -56], [104, -38], [90, -34]]), '#ffd154', 5) + stroke('M-124 40L-96 40L-92 74L-128 74ZM-118 40L-114 26L-106 26L-102 40', '#fff8ec', 5) + stroke('M-60 66L60 66M-60 82L20 82', '#fff8ec', 4, .5), 'translate(900 470) rotate(-2)');
    s += pon(ground(96) + A.boldo(), 640, 826, .86) + pon(ground(96) + A.nube(), 942, 842, .84, 1) + pon(ground(96) + A.aji(), 236, 838, .8) + pon(ground(96) + A.miga({ mood: 'happy' }), 460, 872, .84);
    return s;
  },
  despegue: () => {
    let s = grad('dc', [[0, '#120a30'], [.4, '#43246b'], [.72, '#e07a8b'], [1, '#ffd9a0']]) + lleno('url(#dc)') + estrellas(90, 9, 420) + luz(600, 640, 460, '#ffd9a0', .75);
    s += pon(P.pico(1, '#ffe0d0', '#8a6fb8'), 1010, 830, .9) + pon(P.pico(1, '#ffe0d0', '#9a7cc0'), 170, 840, .72);
    s += flat(limb([[560, 900], [580, 720], [604, 520]], [250, 130, 62]), '#fffdf0', .7) + flat(limb([[580, 900], [592, 740], [606, 530]], [130, 70, 32]), '#ffffff', .95);
    for (const [x, y, k, c] of [[330, 846, 2.2, '#fff3e6'], [860, 850, 2.3, '#fff3e6'], [590, 880, 2.6, '#ffffff'], [160, 890, 1.7, '#ffe3d0'], [1040, 890, 1.8, '#ffe3d0']]) s += P.cloud(x, y, k, c);
    return s + luz(606, 500, 150, '#ffb03a', .8) + pon(P.cafetera(), 612, 474, 1.7, 1, 6);
  },
  piedras: () => { let s = espacio('#120a30', '#3a2470', 4) + pon(N.planeta(1), 1010, 200, .9) + stroke(ell(560, 470, 250, 300), '#7ff0dc', 30, .16) + stroke(ell(560, 470, 250, 300), '#7ff0dc', 7, .4) + stroke(line([[372, 272], [440, 206], [560, 170], [680, 206], [748, 272]]), '#c9fff4', 18, .95) + pon(P.cafetera(), 562, 610, 1.7, 1, 3); for (const [x, y, k, v, r] of [[250, 190, 1.7, 0, 10], [420, 84, 1.2, 1, 40], [772, 120, 1.9, 2, 70], [900, 420, 1.3, 0, 120], [180, 520, 1.1, 2, 0], [980, 640, 1.8, 1, 20], [250, 760, 1.5, 1, 80]]) s += flat(limb([[x + 90 * k * (x < 600 ? -1 : 1), y - 110 * k], [x, y]], [8 * k, 62 * k]), '#c9a6ff', .22) + pon(N.roca(v), x, y, k, 1, r); return s + P.spark(748, 238, 30) + P.spark(398, 246, 22); },
  apagon: () => {
    let s = interior('#3a2959') + ojoDeBuey(600, 220, 118, estrellas(40, 8, 400) + pon(N.planeta(2), 668, 250, .42)) + cano([[-20, 70], [380, 70]]) + cano([[820, 70], [1220, 70]]) + pon(N.caja(0, 0, 1), 176, 470, 1.6) + pon(N.caja(0, 0, 1), 1024, 470, 1.6) + suelo(720);
    s += grad('os', [[0, '#080416', .86], [1, '#080416', .72]]) + lleno('url(#os)');
    const m = pin('miga', 372, 760, .98), t = pin('trigo', 828, 760, .98);
    s += luz(...m, 300, '#ffe9b0', .42) + luz(...t, 300, '#ffe9b0', .42) + luz(600, 640, 330, '#ffe9b0', .3) + pon(ground(96) + conCasco('miga', { mood: 'open' }), 372, 760, .98) + pon(ground(96) + conCasco('trigo', { mood: 'open' }), 828, 760, .98, 1);
    return s + P.thread([[204, 470], [270, 560], m], 4) + P.thread([m, [500, 740], [600, 756], [700, 740], t], 6) + P.thread([t, [930, 560], [996, 470]], 4) + P.spark(600, 752, 22) + P.spark(480, 726, 12) + P.spark(730, 726, 14);
  },
  polizones: () => {
    let s = interior() + cano([[-20, 190], [420, 190], [600, 196], [1220, 190]], 40) + union(300, 190, 90) + union(860, 190, 90) + ojoDeBuey(210, 420, 84, estrellas(30, 3, 700) + pon(N.planeta(0), 250, 450, .3)) + suelo(724) + luz(600, 500, 460, '#ffb0d8', .22);
    for (const [x, y, k, p, f] of [[392, 170, 1.5, 2, 1], [560, 172, 1.15, 0, -1], [748, 172, 1.35, 1, 1], [980, 172, 1.1, 0, 1], [250, 742, 1.7, 0, 1], [980, 756, 1.9, 2, -1], [850, 736, 1.2, 1, -1]]) s += pon(N.pelusa(p), x, y, k, f);
    s += pon(ground(90) + conCasco('pomelo', { mood: 'scared' }), 600, 800, 1.02) + pon(N.pelusa(3), 706, 552, 1.1);
    return s;
  },
  remolino: () => { let s = espacio('#0d0620', '#3a1a4a', 12) + pon(N.remolino(), 660, 380, 1.18) + luz(660, 380, 160, '#ffb060', .9) + pon(N.fragmento(), 660, 380, 1.05, 1, 12) + P.spark(716, 316, 20) + P.spark(604, 440, 15); return s + flat(limb([[180, 860], [246, 786], [318, 712]], [6, 26, 44]), '#fffdf0', .7) + pon(P.cafetera(), 344, 688, 1.02, 1, 42); },
  final: () => valle({ noche: 1, corazon: { open: 7, on: [1, 0, 0, 0, 0] }, hilo: 2, humo: 1, caras: { miga: 'happy', trigo: 'happy', ola: 'open', nube: 'happy', boldo: 'happy', pomelo: 'happy', cielo: 'happy', aji: 'happy' } }),
  tortuga: () => {
    let s = campo() + [[150, 566, .8, 'casa0'], [250, 556, .7, 'casa2'], [1010, 548, .9, 'casa1'], [1110, 552, .7, 'casa0'], [420, 560, .7, 'arbol'], [900, 540, .7, 'pino']].map(([x, y, k, n]) => pon(K.PAISAJE[n](), x, y, k)).join('');
    s += pon(ground(210) + P.tortuga({ mood: 'open' }), 570, 800, 1.42) + luz(600, 210, 150, '#ff9aa4', .6) + [[604, 290, 15], [616, 250, 22], [598, 198, 34]].map(([x, y, r]) => flat(ell(x, y, r), '#fff', .75)).join('') + pon(K.fragmentoC(), 602, 200, .62, 1, 14);
    return s + pone([['pomelo', 250, 858, .74, 1, 'happy'], ['cielo', 1010, 868, .7, 1, 'scared']]) + P.grass(80, 826, 1.3, '#a4e08a') + P.grass(1140, 806, 1.2, '#a4e08a') + flor(330, 862, '#ff9ab0') + flor(904, 872, '#ffd154');
  },
  fogones: () => rincon(70, 176, 1.38) + pon(K.olla(K.BREW.sopa), 266, 408, 1.36) + pon(K.olla(K.BREW.crema), 456, 408, 1.36) + luz(266, 330, 120, '#ffb0b0', .7) + pone([['trigo', 212, 838, .86], ['nube', 452, 850, .86], ['pomelo', 712, 842, .94, 1, 'happy'], ['aji', 946, 846, .9]]),
  fila: () => { let s = campo(['#57b7d6', '#b6e6e0', '#fff0c4']); [[1120, 640, .8], [1010, 650, .86], [900, 664, .92], [780, 684, 1], [650, 706, 1.1], [510, 736, 1.22]].forEach(([x, y, k], i) => { s += vecino(i % 3, x, y, k); }); s += pon(vol(rrect(-190, -300, 360, 300, 12), '#ffe2b4', { s: 14, r: 7, shc: '#d8967a' }) + vol(rrect(-150, -230, 270, 150, 12), '#c98a4b', { s: 7, r: 4 }) + flat(rrect(-136, -216, 242, 122, 8), '#7a3f34') + vol(rrect(-172, -92, 320, 30, 9), '#dba05c', { s: 6, r: 4 }) + vol(rrect(-214, -340, 404, 62, 12), '#e2574c', { s: 9, r: 5, inner: [0, 1, 2, 3].map(i => flat(rrect(-164 + i * 100, -350, 50, 90, 0), '#fff1d6')).join('') }), 180, 800, 1.12) + pon(K.PLATO.sopa(), 100, 706, 1.1) + pon(K.PLATO.ensalada(), 212, 706, 1.1); return s + pone([['trigo', 430, 872, .74, 1, 'happy'], ['miga', 790, 872, .82, 1, 'happy'], ['ola', 1010, 862, .8]]) + pon(K.COSAS_C().sucio3, 560, 872, 1.3); },
  bajada: () => { let s = campo(['#3f9fc4', '#a4dfe0', '#ffe9b4']); s = lleno('#3f9fc4') + g(s, 'rotate(11 600 600) translate(-300 -250) scale(1.5)') + g([0, 1, 2, 3, 4].map(i => stroke(line([[40, 250 + i * 88], [210 - i * 14, 262 + i * 88]]), '#fff', 9, .6)).join(''), 'rotate(12 100 400)') + g(pon(ground(200) + P.tortuga({ mood: 'open' }), 560, 744, 1.8), 'rotate(13 600 700)'); return s + pon(K.rodante(), 1106, 800, 1.2, 1, 40) + pon(K.rodante(), 160, 760, .95, 1, 100) + pon(chef('trigo', { mood: 'scared' }), 1010, 480, .6, 1, 58) + pon(chef('cielo', { mood: 'scared' }), 214, 430, .66, 1, -22) + pon(K.ING.tomate(), 830, 470, .9, 1, 30) + pon(K.PLATO.plato(), 740, 300, 1, 1, -24) + pon(K.ING.cebolla(), 420, 214, .9, 1, 60); },
  gaviotas: () => rincon(236, 160, 1.42, '#a8dcf4') + pon(K.gaviota(0), 250, 300, 1.7) + pon(K.gaviota(1), 990, 214, 1.4, -1) + pon(K.gaviota(0), 600, 190, 1.2, -1) + pone([['ola', 300, 852, .92], ['cielo', 640, 846, .98, 1, 'happy'], ['pomelo', 930, 846, .9]]) + pon(K.PLATO.pizza(), 470, 432, 1.5) + pon(K.gaviota(2), 372, 424, 1.6),
  granolla: () => { let s = grad('gn', [[0, '#1a1446'], [.55, '#5a3486'], [1, '#e88a7a']]) + lleno('url(#gn)') + estrellas(90, 17, 460) + vol(blob([[-60, 700, 0], [260, 640], [600, 626], [960, 640], [1260, 690, 0], [1260, 1000, 0], [-60, 1000, 0]]), '#37607a', { s: 10, r: 9, lic: '#8fc0b0', ro: .9 }); for (const [x, y, k, n] of [[110, 676, .9, 'casa0'], [226, 656, .8, 'casa1'], [990, 652, .84, 'casa2'], [1100, 672, .9, 'casa0']]) s += pon(K.PAISAJE[n](), x, y, k); for (const [x, y] of [[330, 660], [880, 654], [40, 720], [1170, 720]]) s += pon(K.PAISAJE.farol(), x, y, 1.1); s += pon(K.granolla(), 600, 760, 1.35) + [[560, 420, 26], [640, 372, 36], [590, 300, 48]].map(([x, y, r]) => flat(ell(x, y, r), '#fff2e0', .5)).join(''); return s + pone([['pomelo', 214, 850, .82], ['boldo', 1000, 862, .84], ['trigo', 392, 878, .74, 1, 'scared'], ['nube', 812, 880, .76]]); },
  finalcocina: () => valle({ noche: 1, corazon: { open: 7, on: [1, 1, 0, 0, 0] }, hilo: 2, humo: 1, caras: { miga: 'happy', trigo: 'happy', ola: 'open', nube: 'happy', boldo: 'happy', cielo: 'happy', aji: 'happy' } }) + luz(190, 560, 170, '#2a1550', .8),
};
