// Plano de La Cafetera. Lo usan el dibujo, el servidor y el navegador: una sola verdad.
// Unidades del mundo: x hacia la derecha, y hacia abajo. La nave vuela hacia arriba.
export const ANCHO = 1400, ALTO = 1640;

/** Cubiertas de arriba hacia abajo: altura del piso y hasta dónde se camina. */
export const CUBIERTAS = [
  { y: 500, x0: 372, x1: 1028 },
  { y: 830, x0: 382, x1: 1018 },
  { y: 1150, x0: 326, x1: 1074 },
  { y: 1450, x0: 256, x1: 1144 },
];

/** Escaleras: unen la cubierta a (arriba) con la b (abajo). */
export const ESCALERAS = [
  { x: 440, a: 0, b: 1 }, { x: 960, a: 0, b: 1 },
  { x: 580, a: 1, b: 2 }, { x: 820, a: 1, b: 2 },
  { x: 420, a: 2, b: 3 }, { x: 980, a: 2, b: 3 },
];

/** Puestos fijos. */
export const PUESTOS = {
  escudo: { d: 0, x: 700 },
  parches: { d: 1, x: 700 },
  extintor: { d: 2, x: 700 },
  sacos: { d: 2, x: 1052 },
  caldera: { d: 3, x: 700 },
};

/** Uniones de cañería que pueden soltar vapor. h = altura sobre el piso. */
export const FUGAS = [
  { d: 0, x: 535, h: 118 }, { d: 0, x: 865, h: 118 },
  { d: 1, x: 514, h: 124 }, { d: 1, x: 886, h: 124 },
  { d: 2, x: 478, h: 96 }, { d: 2, x: 916, h: 96 },
  { d: 3, x: 300, h: 112 }, { d: 3, x: 880, h: 112 },
];

/** Paredes que se agrietan con las piedras. f = lado. */
export const GRIETAS = CUBIERTAS.flatMap((c, d) => [{ d, x: c.x0, f: -1, h: 112 }, { d, x: c.x1, f: 1, h: 112 }]);

/** Cajas de cables. Se reparan de a dos, una en cada punta. */
export const CAJAS = [{ d: 0, x: 1030, h: 118 }, { d: 1, x: 376, h: 124 }, { d: 2, x: 350, h: 108 }, { d: 3, x: 1112, h: 124 }];
export const PARES = [[0, 2], [1, 3], [0, 3], [1, 2], [2, 3], [0, 1]];

/** Rejillas por donde se cuelan los polizones. */
export const REJILLAS = [{ d: 0, x: 384 }, { d: 1, x: 376 }, { d: 2, x: 519 }, { d: 3, x: 545 }];

/** Puntos del enlace final: dos por cubierta. */
export const LUCES = [
  { d: 3, x: 540 }, { d: 0, x: 700 }, { d: 2, x: 640 }, { d: 1, x: 760 },
  { d: 3, x: 860 }, { d: 1, x: 500 }, { d: 0, x: 540 }, { d: 2, x: 900 },
];

/** Escudo: elipse alrededor de la nave. */
export const ESCUDO = { x: 700, y: 850, a: 830, b: 990, media: 36 };

export const pisoDe = d => CUBIERTAS[d].y;
export const cubiertaDeY = y => { let m = 0; CUBIERTAS.forEach((c, i) => { if (Math.abs(c.y - y) < Math.abs(CUBIERTAS[m].y - y)) m = i; }); return m; };
