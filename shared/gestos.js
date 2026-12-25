// Frases rápidas para la partida: sin chat libre, para que cualquiera pueda jugar tranquilo.
export const GESTOS = [
  { t: '¡Acá!', i: 'pin' }, { t: '¡Voy!', i: 'correr' }, { t: '¡Ayuda!', i: 'ayuda' }, { t: '¡Gracias!', i: 'corazon' },
  { t: '¡Bien ahí!', i: 'estrella' }, { t: '¡Café!', i: 'cafe' }, { t: '¡Escudo!', i: 'escudo' }, { t: 'Jajaja', i: 'risa' },
];
// En la cocina, dos frases cambian por otras más útiles. Por la red solo viaja el número.
const COCINA = GESTOS.map((g, i) => i === 5 ? { t: '¡Un plato!', i: 'plato' } : i === 6 ? { t: '¡Fuego!', i: 'fuego' } : g);
export const gestosDe = mundo => mundo === 'cocina' ? COCINA : GESTOS;
// Lo que responde Lata cuando le das una orden.
export const LATA_DICE = { falla: '¡Bip! Voy', caldera: '¡Bip! Café', escudo: '¡Bip! Escudo', ven: '¡Bip! Contigo' };
