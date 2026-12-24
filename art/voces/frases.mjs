// Entrega al generador de voces la lista de frases con el nombre de su archivo.
import { frases } from '../../src/historia/frases.js';
import { idVoz } from '../../src/juego/voz-id.js';

process.stdout.write(JSON.stringify(frases().map(([q, t]) => [q, t, idVoz(q, t)])));
