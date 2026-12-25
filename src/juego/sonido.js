// Sonido: efectos sintetizados al momento y música propia en ciclos.
// El navegador exige un toque antes de sonar, así que todo nace con el primero.
import { E } from '../app/nucleo.js';
import { idVoz, RUTA_VOZ } from './voz-id.js';

let ctx, sal, efectos, sala, mus, baja, hablas, soplo, chispa;
const PISTAS = { menu: { capas: ['menu'], d: 16 * 4 * 60 / 98, v: .42 }, nave: { capas: ['nave', 'apuro'], d: 24 * 4 * 60 / 112, v: .45 }, cocina: { capas: ['cocina', 'prisa'], d: 24 * 4 * 60 / 126, v: .42 } };

function nace() {
  if (ctx) return ctx; const A = window.AudioContext || window.webkitAudioContext; if (!A) return null;
  ctx = new A({ latencyHint: 'interactive' }); sal = ctx.createDynamicsCompressor(); sal.threshold.value = -9; sal.knee.value = 9; sal.ratio.value = 8; sal.attack.value = .003; sal.release.value = .16; sal.connect(ctx.destination);
  efectos = ctx.createGain(); efectos.gain.value = .9; efectos.connect(sal); mus = ctx.createGain(); mus.gain.value = 1; baja = ctx.createGain(); mus.connect(baja); baja.connect(sal); // «baja» agacha la música mientras alguien habla
  hablas = ctx.createGain(); hablas.gain.value = 1.15; hablas.connect(sal);
  // una sala chica y brillante para que los sonidos compartan el mismo lugar
  const n = Math.round(ctx.sampleRate * .9), ir = ctx.createBuffer(2, n, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { y += (Math.random() * 2 - 1 - y) * .55; d[i] = y * Math.exp(-i / n * 6.5) * .5; } }
  sala = ctx.createGain(); sala.gain.value = .5; const r = ctx.createConvolver(); r.buffer = ir; sala.connect(r); r.connect(efectos);
  const m = Math.round(ctx.sampleRate * 1.6); soplo = ctx.createBuffer(1, m, ctx.sampleRate); const s = soplo.getChannelData(0); for (let i = 0; i < m; i++) s[i] = Math.random() * 2 - 1;
  // crepitar del fuego: chasquidos sueltos sobre un soplo grave
  chispa = ctx.createBuffer(1, m, ctx.sampleRate); const q = chispa.getChannelData(0); let g = 0; for (let i = 0; i < m; i++) { g += (Math.random() * 2 - 1 - g) * .02; q[i] = g * 1.6; } for (let k = 0; k < 26; k++) { const i = Math.floor(Math.random() * (m - 900)), a = .2 + Math.random() * .7; for (let j = 0; j < 700; j++) q[i + j] += (Math.random() * 2 - 1) * a * Math.exp(-j / (40 + a * 90)); }
  return ctx;
}
const activo = () => ctx && ctx.state === 'running';
let atento = 0;
/** Se queda atento al primer toque. En iPhone hay que repetirlo cuando vuelve de otra app. */
export function despierta() {
  if (atento) return; atento = 1; const f = () => { if (!nace() || ctx.state === 'running') return; Promise.resolve(ctx.resume()).then(() => suena()).catch(() => {}); };
  for (const e of ['pointerup', 'touchend', 'keydown', 'click']) addEventListener(e, f, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend().catch(() => {}); else ctx.resume().then(() => suena()).catch(() => {}); });
}

/* ---------- ladrillos ---------- */
let vol = 1, cae = null; // volumen y destino del efecto que se está armando
function tono(f, { t = 0, d = .12, v = .2, a = f, tipo = 'sine', at = .004, pasa = 0, sal: s = .12, vib = 0 } = {}) {
  const T = ctx.currentTime + t, o = ctx.createOscillator(), g = ctx.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, T); if (a !== f) o.frequency.exponentialRampToValueAtTime(Math.max(18, a), T + d);
  if (vib) { const l = ctx.createOscillator(), k = ctx.createGain(); l.frequency.value = 6.4; k.gain.value = f * vib; l.connect(k); k.connect(o.frequency); l.start(T); l.stop(T + d); }
  g.gain.setValueAtTime(.0001, T); g.gain.linearRampToValueAtTime(v * vol, T + at); g.gain.exponentialRampToValueAtTime(.0001, T + Math.max(d, at + .02));
  let n = o; if (pasa) { const q = ctx.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = pasa; o.connect(q); n = q; } n.connect(g); g.connect(cae); if (s) { const e = ctx.createGain(); e.gain.value = s; g.connect(e); e.connect(sala); } o.start(T); o.stop(T + d + .05);
}
function aire({ t = 0, d = .2, v = .2, f = 1200, a = f, q = .8, tipo = 'bandpass', at = .004, sal: s = .1 } = {}) {
  const T = ctx.currentTime + t, o = ctx.createBufferSource(), k = ctx.createBiquadFilter(), g = ctx.createGain(); o.buffer = soplo; o.loop = true; k.type = tipo; k.Q.value = q; k.frequency.setValueAtTime(f, T); if (a !== f) k.frequency.exponentialRampToValueAtTime(a, T + d);
  g.gain.setValueAtTime(.0001, T); g.gain.linearRampToValueAtTime(v * vol, T + at); g.gain.exponentialRampToValueAtTime(.0001, T + Math.max(d, at + .02)); o.connect(k); k.connect(g); g.connect(cae); if (s) { const e = ctx.createGain(); e.gain.value = s; g.connect(e); e.connect(sala); } o.start(T, Math.random() * 1.2); o.stop(T + d + .05);
}
/** Tecla de madera: la voz de casi todo el juego. */
const tecla = (n, t = 0, v = .2, d = .34) => { const f = 440 * 2 ** ((n - 69) / 12); tono(f, { t, d, v, sal: .2 }); tono(f * 3.98, { t, d: d * .3, v: v * .28, sal: 0 }); aire({ t, d: .018, v: v * .35, f: 2600, sal: 0 }); };
const campana = (n, t = 0, v = .12, d = .7) => { const f = 440 * 2 ** ((n - 69) / 12); tono(f, { t, d, v, sal: .5 }); tono(f * 2.01, { t, d: d * .6, v: v * .4, sal: .5 }); tono(f * 5.4, { t, d: d * .2, v: v * .16, sal: .3 }); };
const bronce = (n, t = 0, d = .3, v = .1) => { const f = 440 * 2 ** ((n - 69) / 12); for (const k of [.996, 1.004]) tono(f * k, { t, d, v, tipo: 'sawtooth', pasa: 2300, at: .025, sal: .3 }); };
const bip = (f, t = 0, v = .12, d = .07) => tono(f, { t, d, v, tipo: 'square', pasa: 2800, sal: .1 });
const MAYOR = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24], RE = [62, 65, 67, 69, 72, 74, 77, 79, 81, 84, 86, 89]; // la nave suena en re menor

const S = {
  /* menús */
  boton: () => { tono(620, { a: 330, d: .06, v: .24, sal: .04 }); aire({ d: .02, v: .14, f: 2200, sal: 0 }); },
  elige: ({ n = 0 }) => { tecla(72 + MAYOR[n % 11], 0, .2); tecla(79 + MAYOR[n % 11], .07, .1); },
  listo: () => { tecla(76, 0, .2); tecla(79, .08, .2); tecla(84, .16, .22, .5); },
  pagina: () => { aire({ d: .1, v: .24, f: 900, a: 2600, q: 1.2 }); tono(420, { a: 520, d: .05, v: .15, t: .03 }); },
  entra: () => { tono(300, { a: 760, d: .1, v: .16 }); tecla(84, .09, .16, .5); },
  gesto: ({ n = 0 }) => { const f = 480 + (n % 8) * 46; tono(f, { a: f * 1.35, d: .07, v: .22 }); tono(f * 1.5, { a: f * 1.2, d: .09, v: .2, t: .085 }); },
  estrella: ({ n = 0 }) => { const b = [77, 81, 84][n] ?? 84; tecla(b, 0, .24, .5); campana(b + 12, .02, .1, .9); for (let i = 0; i < 4; i++) campana(b + [12, 16, 19, 24][i], .06 + i * .045, .035, .4); aire({ d: .16, v: .08, f: 5200, tipo: 'highpass', t: .01 }); },
  cuenta: () => { tecla(69, 0, .26, .3); tono(110, { a: 70, d: .14, v: .3 }); }, ya: () => { for (const [i, n] of [74, 77, 81, 86].entries()) tecla(n, i * .035, .2, .6); tono(130, { a: 52, d: .3, v: .4 }); aire({ d: .5, v: .16, f: 400, a: 2400, at: .05 }); },
  /* lo que pasa en la nave */
  alerta: () => { for (let i = 0; i < 3; i++) { bip(880, i * .26, .16, .13); bip(659, i * .26 + .13, .16, .13); } },
  fuga: () => { aire({ d: .55, v: .17, f: 5200, a: 3000, tipo: 'highpass', at: .01 }); tono(1700, { a: 2300, d: .22, v: .025, vib: .02 }); },
  fuego: () => { aire({ d: .5, v: .34, f: 240, a: 1500, q: .7, at: .05 }); aire({ d: .2, v: .13, f: 3000, t: .1 }); tono(90, { a: 150, d: .3, v: .2 }); },
  corte: () => { for (let i = 0; i < 4; i++) aire({ t: i * .045, d: .03, v: .4, f: 3800 - i * 500, q: 2 }); tono(420, { a: 38, d: .75, v: .22, tipo: 'sawtooth', pasa: 1100, t: .1 }); },
  grieta: () => { for (const t of [0, .05, .13]) aire({ t, d: .035, v: .34, f: 1900 - t * 4000, q: 1.4 }); tono(150, { a: 60, d: .2, v: .3, t: .02 }); aire({ d: .5, v: .08, f: 700, a: 300, t: .12 }); },
  arreglo: ({ tipo }) => { const b = { fuga: 74, grieta: 72, fuego: 77, cable: 79 }[tipo] || 74; tecla(b, 0, .2); tecla(b + 3, .07, .2); tecla(b + 7, .14, .24, .5); if (tipo === 'fuego') aire({ d: .3, v: .14, f: 2600, a: 900 }); },
  arregloOtro: () => { tecla(74, 0, .07); tecla(81, .07, .08, .4); },
  golpe: () => { tono(260, { a: 82, d: .13, v: .32 }); aire({ d: .05, v: .22, f: 900 }); },
  impacto: () => { tono(120, { a: 30, d: .6, v: .62 }); aire({ d: .42, v: .42, f: 700, a: 110, q: .6, tipo: 'lowpass' }); aire({ d: .07, v: .22, f: 2400 }); },
  rebote: () => { campana(86, 0, .2, .55); campana(93, .012, .12, .5); tono(190, { a: 420, d: .1, v: .24 }); },
  cae: () => { tono(880, { a: 170, d: .46, v: .15, vib: .015 }); tono(170, { a: 56, d: .2, v: .36, t: .45 }); aire({ t: .45, d: .07, v: .22, f: 600 }); },
  sube: () => { tono(260, { a: 780, d: .24, v: .16 }); tecla(81, .2, .16); tecla(86, .28, .18, .5); }, vuelve: () => tono(300, { a: 620, d: .18, v: .1 }),
  sana: () => { for (let i = 0; i < 5; i++) campana(RE[i + 5], i * .055, .1, .5); },
  combo: ({ n = 2 }) => { const i = Math.min(RE.length - 1, n - 1); tecla(RE[i], .09, .2); tecla(RE[Math.min(RE.length - 1, i + 2)], .16, .22, .5); if (n > 4) campana(RE[Math.min(RE.length - 1, i + 1)] + 12, .2, .07, .6); }, comboFin: () => tono(300, { a: 190, d: .14, v: .06 }),
  hilo: () => { for (let i = 0; i < 6; i++) campana(RE[i + 3] + 12, i * .05, .065, .8); }, une: () => S.hilo(), unidos: () => S.hilo(),
  brillo: () => { campana(98, 0, .09, .4); campana(103, .06, .075, .4); }, tesoro: () => { for (const [i, n] of [74, 78, 81, 86, 90, 93].entries()) { tecla(n, i * .075, .19, .5); campana(n + 12, i * .075 + .02, .05, .7); } },
  hallazgo: () => { tecla(81, 0, .18); tecla(88, .07, .2, .5); campana(93, .1, .07, .6); },
  reserva: () => { for (let i = 0; i < 9; i++) tono(210 + Math.random() * 260, { a: 520 + Math.random() * 300, d: .07, v: .1, t: i * .05 }); for (const n of [62, 69, 74, 78]) bronce(n, .3, .9, .06); },
  enlace: () => { for (const [i, n] of [50, 57, 62, 66, 69, 74].entries()) bronce(n, i * .08, 1.9, .085); for (let i = 0; i < 6; i++) campana(86 + MAYOR[i], .3 + i * .1, .05, .9); },
  grado: () => { bronce(62, 0, .18, .15); bronce(69, .14, .18, .15); bronce(74, .28, .5, .16); }, fragmento: () => { for (let i = 0; i < 9; i++) campana(74 + MAYOR[i], i * .07, .09, 1.1); },
  gana: () => { const m = [[62, 0, .14], [66, .14, .14], [69, .28, .14], [74, .42, .42], [71, .84, .2], [74, 1.04, .2], [78, 1.24, 1.3]]; for (const [n, t, d] of m) { bronce(n, t, d + .1, .1); bronce(n - 5, t, d + .1, .06); tecla(n + 12, t, .16, d + .2); } for (const n of [50, 57, 62, 66]) bronce(n, 1.24, 1.5, .055); for (let i = 0; i < 9; i++) campana(86 + MAYOR[i % 8], 1.3 + i * .09, .05, .8); for (const t of [0, .42, 1.24]) { tono(110, { a: 48, d: .22, v: .4, t }); aire({ t, d: .3, v: .12, f: 6000, tipo: 'highpass' }); } },
  pierde: () => { for (const [i, n] of [65, 64, 63].entries()) { bronce(n, i * .34, .3, .1); bronce(n - 4, i * .34, .3, .06); } for (const n of [62, 58, 50]) tono(440 * 2 ** ((n - 69) / 12), { t: 1.02, d: 1.2, v: .1, tipo: 'sawtooth', pasa: 1500, vib: .018, at: .03, a: 440 * 2 ** ((n - 70) / 12), sal: .3 }); },
  /* manos y pies */
  nada: () => tono(190, { a: 150, d: .06, v: .18, sal: 0 }), embiste: () => { aire({ d: .24, v: .5, f: 500, a: 2600, q: 1.1 }); tono(220, { a: 640, d: .16, v: .2 }); }, bolsillo: () => { tono(180, { a: 560, d: .1, v: .22 }); tono(520, { a: 240, d: .08, v: .12, t: .1 }); },
  lata: () => { bip(1046, 0); bip(1568, .09); }, orden: () => {}, paso: () => { aire({ d: .028, v: .08, f: 700 + Math.random() * 260, sal: 0 }); tono(130, { a: 90, d: .04, v: .1, sal: 0 }); }, trepa: () => tono(840 + Math.random() * 90, { a: 720, d: .04, v: .09, tipo: 'triangle', sal: .1 }),
  cafe: () => { aire({ d: .34, v: .13, f: 2400, a: 1300, q: 1.4 }); for (let i = 0; i < 6; i++) tono(200 + i * 40 + Math.random() * 60, { a: 480 + i * 50, d: .06, v: .13, t: .1 + i * .055 }); tecla(69, .4, .14, .4); }, toma: () => { tono(340, { a: 620, d: .07, v: .2 }); aire({ d: .025, v: .1, f: 1800, sal: 0 }); }, deja: () => { tono(420, { a: 190, d: .08, v: .18 }); aire({ d: .035, v: .1, f: 700, sal: 0 }); },
  puesto: () => { tono(160, { a: 110, d: .07, v: .26 }); bip(740, .06, .1); bip(988, .13, .1, .12); }, atrapa: () => { tono(1300, { a: 2300, d: .08, v: .08 }); tono(520, { a: 1100, d: .07, v: .18, t: .07 }); aire({ t: .1, d: .05, v: .16, f: 2600 }); }, polizon: () => { for (let i = 0; i < 4; i++) tono(1150 + (i % 2) * 260, { a: 1500 + (i % 2) * 200, d: .06, v: .17, t: i * .085, tipo: 'triangle' }); },
  /* la cocina */
  tac: () => { tono(330 + Math.random() * 50, { a: 170, d: .045, v: .2, sal: .06 }); aire({ d: .016, v: .24, f: 2900, sal: 0 }); }, picado: () => { for (let i = 0; i < 2; i++) { tono(300, { a: 160, d: .05, v: .2, t: i * .06 }); aire({ t: i * .06, d: .016, v: .2, f: 2900, sal: 0 }); } tecla(76, .12, .18); tecla(83, .19, .2, .45); },
  echa: () => { tono(260, { a: 620, d: .09, v: .22 }); for (let i = 0; i < 4; i++) tono(300 + i * 70, { a: 620 + i * 80, d: .06, v: .1, t: .08 + i * .05 }); aire({ t: .04, d: .4, v: .12, f: 4200, a: 2600, tipo: 'highpass' }); },
  lista: () => { campana(88, 0, .16, .9); campana(88, .13, .13, .9); }, humea: () => { aire({ d: .8, v: .12, f: 3800, a: 5600, tipo: 'highpass', at: .2 }); bip(700, 0, .08); bip(700, .16, .08); },
  sirve: () => { campana(79, 0, .1, .35); tono(420, { a: 300, d: .09, v: .15 }); tecla(74, .06, .16); }, sale: ({ propina = 0 }) => { campana(91, 0, .2, 1.1); for (const [i, n] of [72, 76, 79, 84].entries()) tecla(n, .06 + i * .055, .18, .5); for (let i = 0; i < propina; i++) campana(96 + i * 3, .34 + i * .08, .08, .5); },
  pedido: () => { campana(84, 0, .1, .4); campana(79, .1, .1, .5); aire({ t: .02, d: .06, v: .1, f: 3200 }); }, apura: () => { for (let i = 0; i < 3; i++) tecla(81, i * .1, .12, .12); }, vence: () => { for (const [i, n] of [67, 63, 58].entries()) bronce(n, i * .16, .26, .11); },
  remoja: () => { aire({ d: .36, v: .34, f: 900, a: 2600, q: .8 }); for (let i = 0; i < 5; i++) tono(500 + Math.random() * 500, { a: 900 + Math.random() * 500, d: .05, v: .09, t: .1 + i * .05 }); }, limpio: () => { tono(1300, { a: 2100, d: .11, v: .09 }); campana(95, .1, .1, .5); }, bota: () => { tono(240, { a: 80, d: .16, v: .3 }); aire({ d: .09, v: .24, f: 600 }); },
  gaviota: () => { for (const [t, f] of [[0, 1500], [.2, 1650], [.42, 1500], [.6, 1350]]) tono(f, { a: f * .62, d: .17, v: .1, t, tipo: 'sawtooth', pasa: 2600, sal: .4 }); }, roba: () => { tono(1500, { a: 900, d: .16, v: .1, tipo: 'sawtooth', pasa: 2400 }); tono(300, { a: 700, d: .08, v: .18, t: .14 }); },
  bajada: () => { tono(980, { a: 240, d: .8, v: .13, vib: .02 }); for (let i = 0; i < 5; i++) aire({ t: .2 + i * .12, d: .06, v: .22, f: 500 + i * 60 }); }, rueda: () => { for (let i = 0; i < 6; i++) tono(130 - i * 4, { a: 80, d: .09, v: .24, t: i * .11, sal: 0 }); }, revienta: () => { tono(170, { a: 50, d: .24, v: .4 }); aire({ d: .2, v: .4, f: 1100, a: 400 }); tecla(81, .1, .16, .4); },
};
const FUERTES = { gana: [3.4, .16], pierde: [2.4, .12], enlace: [1.4, .4], tesoro: [1, .5] }, ultimo = {};
/** Toca un efecto. o.yo = false lo deja de fondo, porque lo hizo otra persona. */
export function toca(q, o = {}) {
  if (!E.ajustes.sonido || !activo() || !S[q] || (q === 'embiste' && o.yo)) return; const a = ctx.currentTime; if (a - (ultimo[q] ?? -1) < (q === 'estrella' ? .02 : .055)) return; ultimo[q] = a;
  vol = o.yo === false ? .42 : 1; cae = efectos; try { S[q](o); } catch {} vol = 1; const f = FUERTES[q]; if (f && suena.pista) { mus.gain.cancelScheduledValues(a); mus.gain.setTargetAtTime(f[1], a, .05); mus.gain.setTargetAtTime(1, a + f[0], .5); }
}

/* ---------- lo que suena de fondo en la partida ---------- */
let fogata, latidoEn = 0, apuroA = 0, apuroB = 0;
export function ambiente({ fuego = false, peligro = false, apuro = 0, fin = false } = {}) {
  apuroA = fin ? 0 : Math.max(0, Math.min(1, (apuro - 1.2) / 2.6)); pinta(); if (!activo()) return; const on = fuego && !fin && E.ajustes.sonido;
  if (on && !fogata) { const o = ctx.createBufferSource(), g = ctx.createGain(); o.buffer = chispa; o.loop = true; g.gain.value = 0; o.connect(g); g.connect(efectos); o.start(); g.gain.setTargetAtTime(.2, ctx.currentTime, .2); fogata = { o, g }; }
  if (!on && fogata) { const f = fogata; fogata = null; f.g.gain.setTargetAtTime(0, ctx.currentTime, .12); f.o.stop(ctx.currentTime + .7); }
  if (peligro && !fin && E.ajustes.sonido && ctx.currentTime > latidoEn) { latidoEn = ctx.currentTime + 1.07; cae = efectos; vol = 1; for (const t of [0, .16]) bip(587, t, .09, .1); tono(74, { a: 50, d: .16, v: .34, sal: 0 }); }
}

/* ---------- música ---------- */
const cintas = new Map(); let quiere = null, vez = 0;
const trae = n => { if (!cintas.has(n)) cintas.set(n, fetch(`/audio/${n}.mp3`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((ok, no) => ctx.decodeAudioData(b, ok, no))).catch(e => { cintas.delete(n); throw e; })); return cintas.get(n); };
function para(seg) { const p = suena.pista; if (!p) return; suena.pista = null; const a = ctx.currentTime; p.g.gain.cancelScheduledValues(a); p.g.gain.setTargetAtTime(0, a, seg / 3); for (const c of p.c) c.o.stop(a + seg * 1.6); }
async function suena() {
  const k = E.ajustes.musica ? quiere : null; if (!ctx || suena.pista?.k === k) return; const turno = ++vez; para(.7); if (!k || !activo()) return;
  const P = PISTAS[k]; for (const n of cintas.keys()) if (!P.capas.includes(n)) cintas.delete(n); // el audio abierto ocupa mucha memoria: queda solo el que se usa
  let b; try { b = await Promise.all(P.capas.map(trae)); } catch { return; } if (turno !== vez || !activo()) return;
  const a = ctx.currentTime + .05, g = ctx.createGain(); g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(P.v, a + .5); g.connect(mus);
  const c = b.map((buf, i) => { const o = ctx.createBufferSource(), h = ctx.createGain(); o.buffer = buf; o.loop = true; o.loopStart = .25; o.loopEnd = .25 + P.d; h.gain.value = i ? 0 : 1; o.connect(h); h.connect(g); o.start(a, .25); return { o, h }; }); suena.pista = { k, g, c }; pinta();
}
suena.pista = null;
function pinta() { const h = suena.pista?.c[1]?.h; if (h) h.gain.setTargetAtTime(Math.max(apuroA, apuroB), ctx.currentTime, .7); }
/** Pide una pista: 'menu', el nombre de un mundo o null. Si la música está apagada en ajustes, calla. */
export function musica(k) { quiere = k; suena(); }
/** Sube la capa de apuro, de 0 a 1. */
export function tension(v) { if (v === apuroB) return; apuroB = v; if (ctx) pinta(); }

/* ---------- voces ---------- */
const dichos = new Map(), hablando = new Map(); // audios ya abiertos, y quién está hablando en cada canal
function traeVoz(id) {
  if (!dichos.has(id)) {
    dichos.set(id, fetch(`${RUTA_VOZ}${id}.mp3`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((ok, no) => ctx.decodeAudioData(b, ok, no))).catch(e => { dichos.delete(id); throw e; }));
    if (dichos.size > 90) dichos.delete(dichos.keys().next().value);
  }
  return dichos.get(id);
}
function agacha() { if (!baja) return; const si = [...hablando.values()].some(v => v.o); baja.gain.setTargetAtTime(si ? .35 : 1, ctx.currentTime, si ? .08 : .3); }
/** Calla un canal, o todos si no se dice cuál. */
export function calla(canal) {
  for (const k of canal === undefined ? [...hablando.keys()] : [canal]) { const v = hablando.get(k); if (!v) continue; hablando.delete(k); if (v.o) { v.g.gain.setTargetAtTime(0, ctx.currentTime, .02); v.o.stop(ctx.currentTime + .1); } }
  agacha();
}
/** Dice una frase con la voz de quien habla ('cuento', un personaje o 'lata'). Devuelve false si las voces están apagadas. */
export function habla(quien, texto, { canal = 'relato', bajo = false } = {}) {
  calla(canal); if (!E.ajustes.voces || !ctx) return false;
  const v = { o: null }; hablando.set(canal, v);
  traeVoz(idVoz(quien, texto)).then(b => {
    if (hablando.get(canal) !== v) return; if (!activo()) { hablando.delete(canal); return; }
    const o = ctx.createBufferSource(), g = ctx.createGain(); o.buffer = b; g.gain.value = bajo ? .75 : 1; o.connect(g); g.connect(hablas);
    o.onended = () => { if (hablando.get(canal) === v) { hablando.delete(canal); agacha(); } }; v.o = o; v.g = g; o.start(); agacha();
  }).catch(() => { if (hablando.get(canal) === v) hablando.delete(canal); });
  return true;
}
/** Abre de antemano las frases de una escena, para que no haya espera. */
export function preparaVoces(lista) { if (ctx && E.ajustes.voces) for (const [q, t] of lista) traeVoz(idVoz(q, t)).catch(() => {}); }
