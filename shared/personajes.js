// Los 8 personajes. Lo usan el sitio, el juego y el servidor.
export const PERSONAJES = {
  miga: { n: 'Miga', animal: 'Pudú', a: 'La más chica y la más valiente', cita: '¡Yo voy primero!', hab: 'Embestida', habT: 'un impulso corto que la saca de apuros o abre camino.', debil: 'Jamás lee las instrucciones.', c: '#f07f35', bg: '#ffd3a8', deep: '#6f2a17', dupla: 'trigo', esc: .52, boton: 1 },
  trigo: { n: 'Trigo', animal: 'Quirquincho', a: 'El escudo más fuerte, el corazón más tímido', cita: '¿Y si vamos juntos?', hab: 'Coraza', habT: 'aguanta un golpe extra antes de caer.', debil: 'Si se asusta, chilla.', c: '#f6bd31', bg: '#ffe7a3', deep: '#5f3a0c', dupla: 'miga', esc: .55 },
  aji: { n: 'Ají', animal: 'Carpintero negro', a: 'Si no funciona, le pega más fuerte', cita: '¡Ya casi! ¡Otro golpe!', hab: 'Mano rápida', habT: 'repara todo en menos tiempo.', debil: 'La paciencia.', c: '#e8382f', bg: '#ffc4b4', deep: '#651226', dupla: 'boldo', esc: .52 },
  boldo: { n: 'Boldo', animal: 'Ranita de Darwin', a: 'El papá del grupo', cita: 'Mmf... respiren hondo.', hab: 'Bolsillo', habT: 'guarda un objeto extra en la boca.', debil: 'Con la boca llena no se le entiende nada.', c: '#67bf47', bg: '#d3ecab', deep: '#1e4a2b', dupla: 'aji', esc: .58, boton: 1 },
  ola: { n: 'Ola', animal: 'Chungungo', a: 'Todo lo que brilla termina en su red', cita: '¡Ola! Digo... ¡hola!', hab: 'Buen ojo', habT: 've repuestos que el resto pasa por alto y con ellos repara el casco.', debil: 'Se distrae con una piedra en plena emergencia.', c: '#1fb8b2', bg: '#b9ece4', deep: '#0b4853', dupla: 'pomelo', esc: .52 },
  pomelo: { n: 'Pomelo', animal: 'Flamenco chileno', a: 'Elegante, hasta que tiene que correr', cita: 'Falta un detalle.', hab: 'Toque final', habT: 'los combos del equipo duran más.', debil: 'Sus propias piernas.', c: '#ff7fa6', bg: '#ffd3e0', deep: '#6f1442', dupla: 'ola', esc: .47 },
  cielo: { n: 'Cielo', animal: 'Cóndor andino', a: 'Le tiene miedo al cielo', cita: 'No miren abajo.', hab: 'Abrazo', habT: 'levanta a un compañero caído en la mitad del tiempo.', debil: 'Las alturas.', c: '#3f6fe0', bg: '#c6d8ff', deep: '#1b2c74', dupla: 'nube', esc: .5 },
  nube: { n: 'Nube', animal: 'Chinchilla', a: 'Un genio que no se puede mojar', cita: 'Lo calculé. Dos veces.', hab: 'Pronóstico', habT: 've la próxima falla antes que el resto.', debil: 'El agua.', c: '#a68bea', bg: '#dfd3ff', deep: '#3a2279', dupla: 'cielo', esc: .55 },
};
export const LISTA = Object.keys(PERSONAJES);
export const LATA = { n: 'Lata', c: '#8b90ad', esc: .6 };
export const DUPLAS = [['miga', 'trigo'], ['aji', 'boldo'], ['ola', 'pomelo'], ['cielo', 'nube']];
