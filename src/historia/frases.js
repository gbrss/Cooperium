// Todo lo que se dice en voz alta en el juego. De aquí salen las voces y las revisa la prueba.
import { GUION } from './guion.js';
import { PERSONAJES, LISTA } from '../../shared/personajes.js';
import { GESTOS, gestosDe, LATA_DICE } from '../../shared/gestos.js';

/** [[quién, texto]] sin repetidos. */
export function frases() {
  const todas = [
    ...Object.values(GUION).flatMap(n => [...n.antes, ...n.despues]).flatMap(c => c.l).map(l => [l.q || 'cuento', l.t]),
    ...LISTA.map(k => [k, PERSONAJES[k].cita]),
    ...LISTA.flatMap(k => [...GESTOS, ...gestosDe('cocina')].map(g => [k, g.t])),
    ...Object.values(LATA_DICE).map(t => ['lata', t]),
  ];
  return [...new Map(todas.map(f => [f.join('|'), f])).values()];
}
