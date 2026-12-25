// Las 5 misiones de la Cocina y el turno sin fin. platos = pedidos por servir con dos en la cocina; a = momento del servicio (0 a 1).
export const NIVELES = {
  c1: { n: 1, titulo: 'Primer servicio', lema: 'Pica, cocina, sirve y a la ventana.', platos: 6, tope: 150, cada: 20, paciencia: 76, carta: { sopa: 1 }, dano: .7, tesoro: 'cuchara', cielo: 0, nuevo: ['pica', 'olla', 'sirve'] },
  c2: { n: 2, titulo: 'Hora punta', lema: 'Más hambre, menos platos: alguien lava.', platos: 9, tope: 185, cada: 16.5, paciencia: 64, carta: { sopa: 1, ensalada: 1.3 }, dano: .85, lava: 1, tesoro: 'pocillo', cielo: 1, nuevo: ['lava', 'ensalada'] },
  c3: { n: 3, titulo: 'Cuesta abajo', lema: 'La tortuga tropieza y todo rueda.', platos: 9, tope: 190, cada: 16.5, paciencia: 64, carta: { crema: 1, empanada: 1.4 }, dano: 1, lava: 1, sacudidas: [{ a: .12, s: 7, n: 2 }, { a: .45, s: 8, n: 3 }, { a: .75, s: 8, n: 4 }], tesoro: 'batidor', cielo: 2, nuevo: ['horno', 'sacudida'] },
  c4: { n: 4, titulo: 'Gaviotas con hambre', lema: 'Ojo con el mesón: se llevan todo.', platos: 10, tope: 210, cada: 16, paciencia: 62, carta: { ensalada: 1, guiso: 1, pizza: 1 }, dano: 1, lava: 1, gaviotas: [{ a: .08, n: 2 }, { a: .35, n: 3 }, { a: .65, n: 4 }], sacudidas: [{ a: .5, s: 6, n: 2 }], tesoro: 'receta', cielo: 3, nuevo: ['gaviota'] },
  c5: { n: 5, titulo: 'La gran olla', lema: 'Un pueblo entero, una sola sopa.', platos: 12, tope: 255, cada: 15.5, paciencia: 60, carta: { sopa: .8, crema: .8, ensalada: 1, empanada: 1, pizza: .6 }, dano: 1, lava: 1, gaviotas: [{ a: .2, n: 2 }, { a: .6, n: 3 }], sacudidas: [{ a: .38, s: 7, n: 3 }, { a: .82, s: 7, n: 3 }], enlace: 1, tesoro: 'campanita', cielo: 4, nuevo: ['enlace'] },
  clibre: { n: 0, titulo: 'Turno sin fin', lema: 'Hasta que se acabe la paciencia.', platos: Infinity, tope: 0, cada: 17, paciencia: 62, carta: { sopa: 1, ensalada: 1, empanada: .8, crema: .7, pizza: .6, guiso: .5 }, dano: 1, lava: 1, libre: 1, cielo: 0, nuevo: [] },
};
export const ORDEN = ['c1', 'c2', 'c3', 'c4', 'c5'];
export const TESOROS = {
  cuchara: { n: 'Cuchara de palo', t: 'Revolvió la primera sopa del pueblo.' }, pocillo: { n: 'Pocillo sin fondo', t: 'Siempre queda para uno más.' },
  batidor: { n: 'Batidor eléctrico', t: 'Es eléctrico porque da la corriente.' }, receta: { n: 'Receta secreta', t: 'Dice «a ojo» once veces.' }, campanita: { n: 'Campanita de servicio', t: 'Suena sola cuando algo queda rico.' },
};
