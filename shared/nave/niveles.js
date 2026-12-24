// Las 5 misiones de la Nave y el viaje libre. Tiempos en segundos; a = momento del viaje (0 a 1).
export const NIVELES = {
  n1: { n: 1, titulo: 'Despegue', lema: 'Café a la caldera y manos a las fugas.', meta: 112, cada: 9, pesos: { fuga: 1 }, dano: .75, tesoro: 'cucharita', cielo: 0, nuevo: ['caldera', 'fuga'] },
  n2: { n: 2, titulo: 'Lluvia de piedras', lema: 'Alguien al escudo, alguien a los parches.', meta: 138, cada: 10, pesos: { fuga: 1 }, dano: .9, lluvias: [{ a: .12, n: 5 }, { a: .4, n: 7 }, { a: .7, n: 9 }], tesoro: 'tornillo', cielo: 1, nuevo: ['escudo', 'grieta'] },
  n3: { n: 3, titulo: 'Apagón', lema: 'Sin luz, solo el hilo que los une.', meta: 148, cada: 10, pesos: { fuga: .7, cable: 1, fuego: .7 }, dano: 1, lluvias: [{ a: .62, n: 6 }], abre: 'cable', tesoro: 'estampilla', cielo: 2, nuevo: ['cable', 'fuego'] },
  n4: { n: 4, titulo: 'Polizones', lema: 'Hay pelusas a bordo y muerden de todo.', meta: 158, cada: 10.5, pesos: { fuga: .8, fuego: .7, cable: .35 }, dano: 1, polizones: [{ a: .1, n: 3 }, { a: .36, n: 4 }, { a: .66, n: 6 }], sacudidas: [{ a: .24, s: 6 }, { a: .54, s: 7 }, { a: .84, s: 7 }], lluvias: [{ a: .46, n: 5 }], tesoro: 'grano', cielo: 3, nuevo: ['pelusa', 'sacudida'] },
  n5: { n: 5, titulo: 'El Remolino', lema: 'Lleguen al centro y enlácense todos.', meta: 170, cada: 10.5, pesos: { fuga: .9, fuego: .8, cable: .6 }, dano: 1, lluvias: [{ a: .16, n: 7 }, { a: .56, n: 9 }], polizones: [{ a: .3, n: 4 }, { a: .74, n: 5 }], sacudidas: [{ a: .42, s: 7 }, { a: .88, s: 7 }], enlace: 1, remolino: 1, tesoro: 'caracola', cielo: 4, nuevo: ['enlace'] },
  libre: { n: 0, titulo: 'Viaje libre', lema: 'Hasta donde aguante la cafetera.', meta: Infinity, cada: 11.5, pesos: { fuga: 1, fuego: .6, cable: .5 }, dano: 1, libre: 1, cielo: 0, nuevo: [] },
};
export const ORDEN = ['n1', 'n2', 'n3', 'n4', 'n5'];
/** Metas de cada misión: llegar, cuidar el casco y no demorarse. */
export const CASCO_ESTRELLA = 60;
export const tiempoEstrella = id => Math.round(NIVELES[id].meta * .96 / 5) * 5;
export const estrellasDe = (id, gano, casco, seg) => gano ? 1 + (casco >= CASCO_ESTRELLA ? 1 : 0) + (seg <= tiempoEstrella(id) ? 1 : 0) : 0;
export const TESOROS = {
  cucharita: { n: 'Cucharita de plata', t: 'La última taza de alguien muy puntual.' }, tornillo: { n: 'Tornillo de la suerte', t: 'Nadie sabe de dónde se cayó. Mejor no preguntar.' },
  estampilla: { n: 'Estampilla lunar', t: 'Correo certificado desde la cara oculta.' }, grano: { n: 'Grano de oro', t: 'Rinde para un café eterno.' }, caracola: { n: 'Caracola estelar', t: 'Si la acercas al oído, suena a despegue.' },
};
