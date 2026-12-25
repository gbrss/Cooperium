// Plano de la cocina sobre la tortuga. Lo usan el dibujo, el servidor y el navegador: una sola verdad.
// Se mira desde arriba y un poco de frente: x hacia la derecha, y hacia quien mira.
export const ANCHO = 1200, ALTO = 1400;

/** Por dónde se camina. */
export const SUELO = { x0: 192, x1: 1008, y0: 522, y1: 1076 };
/** El mesón del medio: hay que rodearlo. */
export const ISLA = { x0: 326, x1: 874, y0: 728, y1: 822 };
export const CUERPO = 26;

/** Puestos fijos. x, y = centro de la cubierta donde se trabaja. */
export const PUESTOS = [
  { id: 0, tipo: 'olla', x: 262, y: 462 }, { id: 1, tipo: 'olla', x: 398, y: 462 },
  { id: 2, tipo: 'horno', x: 552, y: 462 }, { id: 3, tipo: 'extintor', x: 676, y: 462 },
  { id: 4, tipo: 'ventana', x: 822, y: 462 }, { id: 5, tipo: 'retorno', x: 960, y: 462 },
  { id: 6, tipo: 'tabla', x: 380, y: 775 }, { id: 7, tipo: 'meson', x: 490, y: 775 }, { id: 8, tipo: 'tabla', x: 600, y: 775 }, { id: 9, tipo: 'meson', x: 710, y: 775 }, { id: 10, tipo: 'tabla', x: 820, y: 775 },
  { id: 11, tipo: 'fregadero', x: 130, y: 632 }, { id: 12, tipo: 'platos', x: 130, y: 796 }, { id: 13, tipo: 'meson', x: 130, y: 946 },
  { id: 14, tipo: 'basura', x: 1070, y: 632 }, { id: 15, tipo: 'meson', x: 1070, y: 790 }, { id: 16, tipo: 'meson', x: 1070, y: 940 },
  { id: 17, tipo: 'caja', ing: 'tomate', x: 232, y: 1134 }, { id: 18, tipo: 'caja', ing: 'zapallo', x: 416, y: 1134 }, { id: 19, tipo: 'caja', ing: 'lechuga', x: 600, y: 1134 },
  { id: 20, tipo: 'caja', ing: 'cebolla', x: 784, y: 1134 }, { id: 21, tipo: 'caja', ing: 'masa', x: 968, y: 1134 },
];
export const DE = Object.fromEntries(['olla', 'horno', 'extintor', 'ventana', 'retorno', 'tabla', 'meson', 'fregadero', 'platos', 'basura', 'caja'].map(t => [t, PUESTOS.filter(p => p.tipo === t)]));
export const cajaDe = ing => DE.caja.find(c => c.ing === ing);

/** Por aquí ruedan los zapallos cuando la tortuga tropieza. */
export const CARRILES = [608, 940];
/** Alrededor de la gran olla, para revolver entre todos. */
export const LUCES = [{ x: 600, y: 872 }, { x: 430, y: 872 }, { x: 770, y: 872 }, { x: 276, y: 775 }, { x: 924, y: 775 }, { x: 430, y: 678 }, { x: 770, y: 678 }, { x: 600, y: 678 }];
