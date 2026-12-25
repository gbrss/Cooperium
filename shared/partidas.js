// Arma la partida del mundo que toque. La usan las salas y el modo solitario.
import { Nave, premios as titulosNave } from './nave/simulacion.js';
import { Cocina, TITULOS } from './cocina/simulacion.js';
import { mundoDe } from './mundos.js';

const CLASE = { nave: Nave, cocina: Cocina };
export const crear = o => new CLASE[mundoDe(o.nivel).id](o);
/** Recupera una partida congelada. */
export const revivir = t => CLASE[mundoDe(JSON.parse(t).nivel).id].revivir(t);

/** Un título simpático para cada uno, según lo que más hizo. */
export function premios(gente, nivel) {
  if (mundoDe(nivel).id === 'nave') return titulosNave(gente);
  const usados = new Set(), sal = {}, pares = gente.flatMap(p => Object.keys(TITULOS).map(k => ({ p, k, v: (p.e[k] || 0) * TITULOS[k][2] }))).filter(o => o.v > 0).sort((a, b) => b.v - a.v);
  for (const o of pares) if (!sal[o.p.id] && !usados.has(o.k)) { sal[o.p.id] = [TITULOS[o.k][0], TITULOS[o.k][1](o.p.e[o.k])]; usados.add(o.k); }
  for (const p of gente) sal[p.id] ||= p.e.camino > 6000 ? ['Pies ligeros', `${Math.round(p.e.camino / 100)} metros corridos`] : ['Buen ánimo', 'siempre presente'];
  return sal;
}
