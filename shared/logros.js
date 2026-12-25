// Logros: los personales miran tus totales; los de dupla piden terminar una misión con los dos personajes.
import { DUPLAS, PERSONAJES } from './personajes.js';
import { MUNDOS, mundoDe } from './mundos.js';
/** m = contador que lo llena (en stats) y meta; sin m se entrega al terminar una partida. */
export const LOGROS = {
  despegue: { n: 'Primer despegue', t: 'Completa la misión 1 de la Nave.', c: '#f07f35' },
  barista: { n: 'Barista estelar', t: 'Echa 50 sacos de café a la caldera.', c: '#a8602f', m: ['sacos', 50] },
  acero: { n: 'Manos de acero', t: 'Sella 60 fugas de vapor.', c: '#5b7bd0', m: ['reparar', 60] },
  muro: { n: 'Muro humano', t: 'Devuelve 60 piedras con el escudo.', c: '#1fb8b2', m: ['rebotes', 60] },
  curitas: { n: 'Doctor del casco', t: 'Pon 30 parches.', c: '#e8856a', m: ['parches', 30] },
  bombero: { n: 'Apaga todo', t: 'Apaga 60 llamas.', c: '#e8382f', m: ['fuegos', 60] },
  hilo: { n: 'Hilo firme', t: 'Une 25 cables con alguien en la otra punta.', c: '#d99a1c', m: ['cables', 25] },
  pelusas: { n: 'Cazapelusas', t: 'Espanta 40 polizones.', c: '#d85fae', m: ['pelusas', 40] },
  corazon: { n: 'Buen corazón', t: 'Levanta a 15 compañeros caídos.', c: '#ff5f6d', m: ['levantar', 15] },
  impecable: { n: 'Sin un rasguño', t: 'Llega con el casco sobre 95 %.', c: '#4b8df0' },
  onda: { n: 'En la misma onda', t: 'Túrnense para arreglar y hagan un combo de 10.', c: '#8467cf' },
  ocho: { n: 'Tripulación completa', t: 'Termina una misión de a 8.', c: '#67bf47' },
  lata: { n: 'Lata y yo', t: 'Completa las 5 misiones de la Nave en solitario.', c: '#6d70a0' },
  fragmento: { n: 'Primer fragmento', t: 'Recupera el fragmento de la Nave.', c: '#ff9a4d' },
  quince: { n: 'Quince estrellas', t: 'Tres estrellas en las 5 misiones de la Nave.', c: '#f6bd31' },
  red: { n: 'La red de Ola', t: 'Encuentra los 5 tesoros de la Nave.', c: '#1fa3a8' },
  lejos: { n: 'Lejísimos', t: 'Recorre 2.500 km en un viaje libre.', c: '#3a2279' },
  servicio: { n: 'Primer servicio', t: 'Completa la misión 1 de la Cocina.', c: '#ff5f6d' },
  cuchillo: { n: 'Cuchillo veloz', t: 'Pica 120 ingredientes.', c: '#67bf47', m: ['picar', 120] },
  ventana: { n: 'Voz de la ventana', t: 'Entrega 60 platos.', c: '#f07f35', m: ['platos', 60] },
  espuma: { n: 'Espuma de oro', t: 'Lava 40 platos.', c: '#4b8df0', m: ['lavados', 40] },
  espanta: { n: 'Espantapájaros', t: 'Espanta 25 gaviotas.', c: '#8467cf', m: ['gaviotas', 25] },
  sinqueja: { n: 'Ni una queja', t: 'Termina un servicio con la paciencia sobre 95 %.', c: '#1fb8b2' },
  latachef: { n: 'Lata, a la cocina', t: 'Completa las 5 misiones de la Cocina en solitario.', c: '#6d70a0' },
  tomate: { n: 'Segundo fragmento', t: 'Recupera el fragmento de la Cocina.', c: '#e8382f' },
  cordon: { n: 'Cordón azul', t: 'Tres estrellas en las 5 misiones de la Cocina.', c: '#3f6fe0' },
  cajon: { n: 'El cajón de Pomelo', t: 'Encuentra los 5 tesoros de la Cocina.', c: '#ff7fa6' },
  sinfin: { n: 'Turno doble', t: 'Sirve 30 platos en un turno sin fin.', c: '#a8602f' },
  ...Object.fromEntries(DUPLAS.map(([a, b]) => [`dupla-${a}`, { n: `${PERSONAJES[a].n} y ${PERSONAJES[b].n}`, t: `Terminen una misión: tú con ${PERSONAJES[a].n} o ${PERSONAJES[b].n} y alguien con la otra mitad.`, dupla: [a, b], c: PERSONAJES[a].c }])),
};
/** Cascos y broches: se ganan con estrellas de cualquier mundo (de solitario y equipo cuenta la mejor de cada misión). */
export const CASCOS = {
  burbuja: { n: 'Burbuja', pide: 0 }, antenas: { n: 'Antenas', pide: 3 }, cafetera: { n: 'Cafetera', pide: 6 }, pecera: { n: 'Pecera', pide: 10 }, galaxia: { n: 'Galaxia', pide: 15 },
};
export const BROCHES = {
  luz: { n: 'Luz', c: ['#fff0bd', '#fffdf0'], t: 'El de siempre.' }, brasa: { n: 'Brasa', c: ['#ff9a4d', '#ffe3c4'], logro: 'fragmento' }, rubi: { n: 'Rubí', c: ['#ff5f6d', '#ffdfe2'], logro: 'tomate' }, marea: { n: 'Marea', c: ['#3fd3d0', '#d8fffb'], logro: 'red' },
  chicle: { n: 'Chicle', c: ['#ff7fc0', '#ffe3f3'], logro: 'pelusas' }, arcoiris: { n: 'Arcoíris', c: ['arcoiris', '#ffffff'], logro: 'quince' },
};
export const abreCasco = (id, estrellas) => Object.hasOwn(CASCOS, id) && CASCOS[id].pide <= estrellas;
export const abreBroche = (id, logros) => Object.hasOwn(BROCHES, id) && (!BROCHES[id].logro || logros.includes(BROCHES[id].logro));

/** Logros que se ganan al terminar una partida. r = resultado de la partida, yo = fila del jugador, st = totales ya sumados. */
export function logrosDe({ r, yo, st, modo, avance = {}, tesoros = [] }) {
  const g = [], ok = r.gano && !r.libre;
  for (const [id, l] of Object.entries(LOGROS)) if (l.m && (st[l.m[0]] || 0) >= l.m[1]) g.push(id);
  if (ok && r.nivel === 'n1') g.push('despegue');
  const mundo = mundoDe(r.nivel).id;
  if (ok && r.nivel === 'c1') g.push('servicio');
  if (ok && r.casco >= 95) g.push(mundo === 'nave' ? 'impecable' : 'sinqueja');
  if (r.combo >= 10) g.push('onda');
  if (ok && r.gente.filter(p => p.on).length >= 8) g.push('ocho');
  if (ok && r.nivel === 'n5') g.push('fragmento');
  if (ok && r.nivel === 'c5') g.push('tomate');
  if (r.nivel === 'libre' && r.km >= 2500) g.push('lejos');
  if (r.nivel === 'clibre' && r.km >= 30) g.push('sinfin');
  for (const [m, solo, todas, tesoro] of [['nave', 'lata', 'quince', 'red'], ['cocina', 'latachef', 'cordon', 'cajon']]) {
    const N = MUNDOS[m].orden;
    if (N.every(n => avance.solo?.[n]?.e)) g.push(solo);
    if (N.every(n => Math.max(avance.solo?.[n]?.e || 0, avance.coop?.[n]?.e || 0) >= 3)) g.push(todas);
    if (MUNDOS[m].tesoros.every(t => tesoros.includes(t))) g.push(tesoro);
  }
  if (ok && modo === 'coop') for (const [a, b] of DUPLAS) if ((yo.char === a && r.gente.some(p => p.on && p.char === b)) || (yo.char === b && r.gente.some(p => p.on && p.char === a))) g.push(`dupla-${a}`);
  return g;
}
