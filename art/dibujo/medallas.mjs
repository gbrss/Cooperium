// Medallas de los logros: un disco como las fichas de personaje, con un ícono calado.
import { vol, flat, stroke, g, ell, blob, line, poly, limb, rrect, furry, sh, li, uid } from './core.mjs';
import { ICON, token } from './icons.mjs';
import { starPath } from './outfits.mjs';
import { LOGROS } from '../../shared/logros.js';
import { PERSONAJES } from '../../shared/personajes.js';
const F = '#fffaf0';
/** Íconos en una caja de 100 x 100 centrada. k = color del calado. */
export const DIBUJO = {
  despegue: k => flat(blob([[-15, 26], [-22, -6], [-13, -34], [0, -46], [13, -34], [22, -6], [15, 26]]), F) + flat(blob([[-22, 4], [-38, 22], [-36, 34, .3], [-16, 24]]), F) + flat(blob([[22, 4], [38, 22], [36, 34, .3], [16, 24]]), F) + flat(ell(0, -12, 9), k) + flat(blob([[-9, 31], [9, 31], [0, 50, .2]]), F),
  barista: k => flat(blob([[-32, -10, .2], [22, -10, .2], [18, 24], [6, 36], [-16, 36], [-28, 24]]), F) + stroke(ell(26, 8, 13, 13), F, 7) + flat(rrect(-38, 40, 68, 6, 3), F) + stroke(line([[-16, -20], [-21, -31], [-14, -42]]), F, 6) + stroke(line([[4, -20], [-1, -31], [6, -42]]), F, 6) + flat(ell(-5, 12, 8, 11, 24), k) + stroke(line([[-2, 2], [-7, 11], [-3, 20]]), F, 2.6),
  acero: () => g(flat(blob([[-7, 40], [-8, -4], [-22, -16], [-24, -34], [-12, -48, .3], [-9, -30, .5], [0, -23], [9, -30, .5], [12, -48, .3], [24, -34], [22, -16], [8, -4], [7, 40], [0, 46]]), F), 'rotate(38)'),
  muro: k => flat('M0 -46L38 -34C38 6 26 30 0 46C-26 30 -38 6 -38 -34Z', F) + stroke(line([[-16, 0], [-4, 13], [18, -14]], .2), k, 9),
  curitas: k => g(flat(rrect(-46, -17, 92, 34, 17), F) + flat(rrect(-14, -11, 28, 22, 5), k) + [-34, -26, 26, 34].flatMap(x => [-6, 6].map(y => flat(ell(x, y, 2.8), k))).join(''), 'rotate(-38)'),
  bombero: k => flat(blob([[0, -48, .2], [22, -20], [20, -6], [30, -14, .3], [34, 16], [18, 40], [0, 45], [-18, 40], [-34, 16], [-26, -8], [-16, 2], [-14, -22]]), F) + flat(blob([[2, -2, .3], [14, 18], [8, 34], [-6, 35], [-14, 20]]), k),
  hilo: () => stroke(line([[-44, 14], [-24, -14], [-4, 8]]), F, 8) + stroke(line([[4, -8], [24, 14], [44, -14]]), F, 8) + flat(ell(-44, 16, 9), F) + flat(ell(44, -16, 9), F) + flat(poly([[6, -30], [-12, 4], [0, 4], [-6, 30], [13, -5], [1, -5]]), F),
  pelusas: k => flat(furry(0, 6, 25, 24, 13, 12, .3, 0), F) + stroke('M-10 -20L-16 -38M10 -20L16 -38', F, 5) + flat(ell(-17, -42, 6), F) + flat(ell(17, -42, 6), F) + flat(ell(-9, 3, 5, 7), k) + flat(ell(9, 3, 5, 7), k) + stroke(line([[-7, 17], [0, 21], [7, 17]]), k, 4),
  corazon: k => flat('M0 40C-14 26 -46 6 -46 -18C-46 -36 -33 -44 -21 -44C-11 -44 -3 -39 0 -31C3 -39 11 -44 21 -44C33 -44 46 -36 46 -18C46 6 14 26 0 40Z', F) + stroke('M0 -18L0 14M-16 -2L16 -2', k, 9),
  impecable: k => flat(starPath(0, 2, 46, 21), F) + flat(starPath(0, 2, 20, 9), k),
  onda: () => [0, 1, 2].map(i => stroke(line([[-44, -20 + i * 21], [-26, -32 + i * 21], [-6, -20 + i * 21], [14, -8 + i * 21], [34, -20 + i * 21], [44, -26 + i * 21]]), F, 9)).join(''),
  ocho: () => [[-26, -14, .8], [26, -14, .8], [0, 4, 1.05]].map(([x, y, q]) => g(flat(ell(0, -10, 13, 13), F) + flat(blob([[-22, 32, .3], [-20, 14], [-8, 6], [8, 6], [20, 14], [22, 32, .3]]), F), `translate(${x} ${y}) scale(${q})`)).join(''),
  lata: k => flat(rrect(-28, -30, 56, 66, 10), F) + flat(ell(0, -32, 32, 9), F) + flat(rrect(-20, -16, 40, 26, 8), k) + flat(ell(-8, -3, 4, 6), F) + flat(ell(8, -3, 4, 6), F) + stroke('M-40 6L-28 2M28 2L40 -10', F, 7),
  fragmento: k => flat(blob([[-8, -46, .3], [26, -40, .5], [46, -12, .5], [30, 24, .2], [8, 14, .2], [-6, 44, .2], [-30, 12, .3], [-14, -8, .2], [-40, -24, .3]]), F) + flat(ell(12, -20, 12, 6, -28), k),
  quince: () => flat(starPath(0, -14, 30, 14), F) + flat(starPath(-26, 22, 20, 9), F) + flat(starPath(26, 22, 20, 9), F),
  red: k => stroke('M14 -34L40 -50', F, 7) + flat(blob([[-34, -30], [0, -40], [26, -20], [28, 12], [10, 38], [-20, 40], [-40, 16], [-44, -10]]), F) + stroke('M-30 -20L14 30M-40 0L-6 38M-10 -34L26 8M-40 6L4 -36M-28 30L24 -18M-4 38L28 2', k, 3.6),
  lejos: k => flat(ell(0, 0, 27), F) + stroke(line([[-48, 16], [-26, 21], [8, 10], [36, -8], [48, -20]]), k, 12) + stroke(line([[-48, 16], [-26, 21], [8, 10], [36, -8], [48, -20]]), F, 6) + flat(starPath(-34, -32, 9, 4), F) + flat(starPath(36, 32, 7, 3), F),
  servicio: k => flat(blob([[-26, 6], [-42, -10], [-36, -32], [-18, -34], [-4, -48], [16, -42], [22, -32], [40, -28], [42, -8], [26, 6]]), F) + flat(rrect(-27, 10, 54, 24, 6), F) + stroke('M-10 -4L-12 -18M8 -4L9 -20', k, 5),
  cuchillo: () => g(flat(rrect(-7, 14, 14, 34, 7), F) + flat(blob([[-8, 10, .2], [-12, -28], [-6, -50, .2], [14, -26], [12, 10, .2]]), F), 'rotate(34)'),
  ventana: k => flat(ell(0, 18, 46, 13), F) + flat('M-34 12C-34 -14 -18 -28 0 -28C18 -28 34 -14 34 12Z', F) + flat(ell(0, -34, 7), F) + stroke(line([[-22, 6], [-18, -8], [-8, -16]]), k, 6),
  espuma: k => flat(ell(-14, 10, 28), F) + flat(ell(-14, 10, 13), k) + flat(ell(24, -18, 17), F) + flat(ell(29, -23, 5), k) + flat(ell(30, 20, 10), F) + flat(ell(-24, -34, 9), F),
  espanta: k => stroke(line([[-48, -8], [-26, -28], [0, 4], [26, -28], [48, -8]]), F, 12) + flat(ell(0, 8, 13, 17), F) + flat(poly([[-6, 20], [6, 20], [0, 38]]), F) + flat(ell(-5, 5, 2.6), k) + flat(ell(5, 5, 2.6), k),
  sinqueja: k => flat(ell(0, 0, 42), F) + flat(ell(-14, -10, 5, 7), k) + flat(ell(14, -10, 5, 7), k) + stroke(line([[-22, 10], [0, 26], [22, 10]]), k, 7),
  latachef: k => flat(rrect(-26, -10, 52, 50, 10), F) + flat(rrect(-19, 0, 38, 24, 8), k) + flat(ell(-8, 12, 4, 6), F) + flat(ell(8, 12, 4, 6), F) + flat(blob([[-18, -14], [-30, -26], [-24, -42], [-8, -42], [2, -50], [16, -44], [28, -38], [28, -24], [18, -14]]), F),
  tomate: k => flat(blob([[-46, -18, .3], [-14, -44, .4], [4, -24, .2], [40, -34, .3], [28, 2, .2], [44, 30, .3], [6, 28, .2], [-18, 46, .3], [-20, 10, .2]]), F) + flat(ell(-10, -20, 11, 6, -28), k),
  cordon: k => flat(poly([[-22, 8], [-34, 48], [-16, 40], [-4, 50], [0, 20]]), F) + flat(poly([[22, 8], [34, 48], [16, 40], [4, 50], [0, 20]]), F) + flat(ell(0, -12, 32), F) + flat(starPath(0, -12, 21, 10), k),
  cajon: k => flat(rrect(-44, -22, 88, 50, 9), F) + stroke('M-34 -12L34 -12', k, 4) + flat(ell(0, 6, 8), k) + stroke('M-20 -28L-20 -46M0 -28L0 -50M20 -28L20 -44', F, 8) + flat(ell(-20, -44, 8, 9), F) + flat(ell(20, -42, 8, 9), F),
  sinfin: k => stroke(line([[0, 0], [16, -18], [36, -10], [36, 10], [16, 18], [0, 0], [-16, -18], [-36, -10], [-36, 10], [-16, 18], [0, 0]]), F, 12),
};
export const medalla = id => {
  const L = LOGROS[id];
  if (L.dupla) { const [a, b] = L.dupla; return g(token(b, PERSONAJES[b].c, 40), 'translate(24 14)') + stroke(ell(-22, -10, 42, 42), '#2b1836', 7) + g(token(a, PERSONAJES[a].c, 40), 'translate(-22 -10)'); }
  return vol(ell(0, 0, 62), sh(L.c, .7), { s: 8, r: 5 }) + vol(ell(0, 0, 51), L.c, { s: 7, r: 4 }) + g(DIBUJO[id](L.c), 'scale(.72)');
};
/** Ficha de Lata, para la lista de la tripulación. */
export const fichaLata = (r = 50) => vol(ell(0, 0, r), '#8b90ad', { s: r * .12, r: r * .07 }) + g(DIBUJO.lata('#6d70a0'), `scale(${(r * .0135).toFixed(3)})`);
