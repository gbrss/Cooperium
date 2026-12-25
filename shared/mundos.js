// Los mundos que ya se pueden jugar y todo lo que comparten: misiones, estrellas, tesoros y textos.
import * as nave from './nave/niveles.js';
import * as cocina from './cocina/niveles.js';

export const MUNDOS = {
  nave: { id: 'nave', cap: 1, n: 'Nave en emergencia', lugar: 'La Cafetera', libre: 'libre', unidad: 'km', orden: nave.ORDEN, tesoros: Object.keys(nave.TESOROS), color: '#ff9a4d', icono: '/img/cafetera.webp',
    verbo: 'Despegar', parte: '¡Despegar!', metas: ['Llegar', 'Casco sobre 60 %'], final: ['¡Llegaron!', 'La cafetera se enfrió', 'Pasa hasta en las mejores cocinas. Un café y de nuevo.', 'Llegaron', 'Casco'], suave: 'Modo tranquilo: menos fallas y más tiempo', lema: '¿Hasta dónde aguanta la cafetera?', carga: 'Calentando la cafetera...', sigue: 'La nave sigue volando mientras lees esto.', guarda: 'A la red de Ola', fragmento: 'n5' },
  cocina: { id: 'cocina', cap: 2, n: 'Cocina de locos', lugar: 'La Tortuga', libre: 'clibre', unidad: 'platos', orden: cocina.ORDEN, tesoros: Object.keys(cocina.TESOROS), color: '#ff5f6d', icono: '/img/tortuga.webp',
    verbo: 'Cocinar', parte: '¡A cocinar!', metas: ['Servir todo', 'Paciencia sobre 60 %'], final: ['¡Todo servido!', 'Se fue la clientela', 'A cualquiera se le quema una sopa. Delantal y de nuevo.', 'Sirvieron todo', 'Paciencia'], suave: 'Modo tranquilo: menos pedidos y más tiempo', lema: '¿Cuántos platos antes de cerrar?', carga: 'Encendiendo los fogones...', sigue: 'Los pedidos siguen llegando mientras lees esto.', guarda: 'Al cajón de Pomelo', fragmento: 'c5' },
};
export const NIVELES = { ...nave.NIVELES, ...cocina.NIVELES }, TESOROS = { ...nave.TESOROS, ...cocina.TESOROS }, LISTA_MUNDOS = Object.values(MUNDOS);
/** Todas las misiones con estrellas, mundo por mundo. */
export const TODAS = LISTA_MUNDOS.flatMap(m => m.orden), ESTRELLAS = TODAS.length * 3;
export const mundoDe = nivel => LISTA_MUNDOS.find(m => m.libre === nivel || m.orden.includes(nivel)) || MUNDOS.nave;
/** La misión que viene en el mismo mundo, o null si era la última. */
export const despuesDe = nivel => { const o = mundoDe(nivel).orden; return o[o.indexOf(nivel) + 1] || null; };
export const antesDe = nivel => { const o = mundoDe(nivel).orden; return o[o.indexOf(nivel) - 1] || null; };
/** Metas de cada misión: llegar, cuidar el medidor y no demorarse. */
export const CUIDA = 60;
export const tiempoEstrella = id => cocina.NIVELES[id] ? cocina.NIVELES[id].tope : nave.tiempoEstrella(id);
export const estrellasDe = (id, gano, casco, seg) => gano ? 1 + (casco >= CUIDA ? 1 : 0) + (seg <= tiempoEstrella(id) ? 1 : 0) : 0;
/** Lo menos que puede durar una victoria de verdad. */
export const minimo = id => cocina.NIVELES[id] ? cocina.NIVELES[id].tope * .3 : NIVELES[id].meta * .66;
