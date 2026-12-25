// Qué se cocina y cómo. Todo cabe en textos cortos para que viaje rápido por la red:
// 'tomate' crudo, 'tomate+' picado, 'plato' limpio, 'plato:sopa' servido, 'sucio:2' dos platos por lavar.
export const INGREDIENTES = { tomate: { n: 'Tomate', pica: 1 }, zapallo: { n: 'Zapallo', pica: 1 }, lechuga: { n: 'Lechuga', pica: 1 }, cebolla: { n: 'Cebolla', pica: 1 }, masa: { n: 'Masa', pica: 0 } };
/** en = dónde se prepara; de = lo que lleva, ya picado. */
export const RECETAS = {
  sopa: { n: 'Sopa de tomate', en: 'olla', de: ['tomate', 'tomate'] },
  crema: { n: 'Crema de zapallo', en: 'olla', de: ['zapallo', 'zapallo'] },
  guiso: { n: 'Guiso de la casa', en: 'olla', de: ['tomate', 'zapallo'] },
  ensalada: { n: 'Ensalada', en: 'plato', de: ['lechuga', 'tomate'] },
  empanada: { n: 'Empanada', en: 'horno', de: ['cebolla', 'masa'] },
  pizza: { n: 'Pizza', en: 'horno', de: ['masa', 'tomate'] },
};
export const LISTO = i => INGREDIENTES[i]?.pica ? i + '+' : i;
export const base = c => c ? c.replace('+', '') : c;
export const crudo = c => !!INGREDIENTES[c]?.pica;
/** Se puede echar a una olla, al horno o a un plato. */
export const preparado = c => !!c && (c.endsWith('+') || c === 'masa');
export const esPlato = c => !!c && c.startsWith('plato');
export const contenido = c => c?.startsWith('plato:') ? c.slice(6) : null;
const mismo = (a, b) => a.length === b.length && [...a].sort().join() === [...b].sort().join();
/** Receta que sale de estos ingredientes en este lugar. */
export const recetaDe = (en, l) => Object.keys(RECETAS).find(r => RECETAS[r].en === en && mismo(RECETAS[r].de, l)) || null;
/** ¿Con lo que ya hay más esto todavía se llega a alguna receta? */
export function cabe(en, l, i) {
  const t = [...l, i];
  return Object.values(RECETAS).some(r => { if (r.en !== en) return false; const d = [...r.de]; return t.every(x => { const k = d.indexOf(x); if (k < 0) return false; d.splice(k, 1); return true; }); });
}
/** Suma un ingrediente picado a un plato. Devuelve el plato nuevo o null. */
export function junta(plato, ing) {
  if (!esPlato(plato) || !preparado(ing)) return null; const c = contenido(plato); if (RECETAS[c]) return null;
  const l = c ? [base(c)] : [], i = base(ing); if (!cabe('plato', l, i)) return null; const r = recetaDe('plato', [...l, i]); return 'plato:' + (r || i + '+');
}
/** Plato terminado, listo para la ventana. */
export const servido = c => { const r = contenido(c); return RECETAS[r] ? r : null; };
