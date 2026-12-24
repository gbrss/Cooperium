import { vol, flat, stroke, g, ell, blob, line, poly, limb, rrect, cloudy, sh, li, INK } from './core.mjs';
// Cada ícono dibuja el nombre del personaje. Caja de 100x100 centrada en 0,0. c = relleno, k = calado
export const ICON = {
  miga: (c, k) => flat(blob([[-38, -18], [-34, -38], [-14, -42], [0, -36], [14, -42], [34, -38], [38, -18], [30, -8], [32, 34, .5], [24, 40, .6], [-24, 40, .6], [-32, 34, .5], [-30, -8]]), c) + flat(ell(-10, -14, 5), k) + flat(ell(12, -4, 4.5), k) + flat(ell(-8, 12, 4.5), k) + flat(ell(12, 22, 5), k),
  trigo: (c, k) => stroke('M0 46L0 -20', c, 7) + [[-14, 18, 38], [14, 18, -38], [-15, 0, 38], [15, 0, -38], [-14, -18, 34], [14, -18, -34]].map(([x, y, r]) => flat(ell(x, y, 7.5, 14, r * -1), c)).join('') + flat(ell(0, -34, 8, 15), c),
  aji: (c, k) => flat('M-22 -22C-6 -36 22 -30 26 -8C30 18 6 40 -34 42C-14 32 -4 20 -8 4C-10 -6 -18 -12 -22 -22Z', c) + stroke(line([[4, -28], [10, -40], [24, -46]]), c, 8) + stroke(line([[12, -14], [15, 0], [8, 16]]), k, 5),
  boldo: (c, k) => flat(blob([[-34, 36, .2], [-38, 0], [-18, -32], [36, -40, .2], [36, 6], [8, 34]]), c) + stroke(line([[-42, 44], [-10, 8], [20, -24]]), k, 5) + stroke('M-10 8L-14 -12M4 -7L2 -24M-10 8L12 10M4 -7L22 -4', k, 3.6),
  ola: (c, k) => flat('M-46 30C-40 -10 -16 -38 14 -36C36 -34 46 -16 42 2C38 -10 26 -14 18 -8C8 0 12 18 30 22C36 24 42 24 46 22L46 36L-46 36Z', c) + stroke(line([[-30, 24], [-20, 0], [0, -20]]), k, 5),
  cielo: (c, k) => flat(ell(0, 0, 21), c) + [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<g transform="rotate(${a})">${flat(rrect(-5, -46, 10, 17, 5), c)}</g>`).join('') + flat(ell(-6, -7, 6, 5, -30), k),
  nube: (c, k) => flat(blob([[-44, 22], [-46, 2], [-32, -10], [-24, -10], [-16, -30], [8, -34], [24, -18], [38, -12], [46, 6], [40, 24], [24, 30], [-28, 30]]), c) + stroke(line([[-22, 4], [-12, -8], [4, -8]]), k, 5),
  pomelo: (c, k) => flat('M-46 -14L46 -14C46 18 26 38 0 38C-26 38 -46 18 -46 -14Z', c) + stroke('M-34 -14C-34 12 -20 27 0 27C20 27 34 12 34 -14', k, 4) + stroke('M0 -12L0 24M0 -12L-20 15M0 -12L20 15', k, 4),
};
export const token = (n, col, r = 50) => vol(ell(0, 0, r), col, { s: r * .12, r: r * .07 }) + g(ICON[n]('#fffaf0', col), `scale(${(r * .0128).toFixed(3)})`);
