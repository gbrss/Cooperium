// Deja listas las imágenes del mundo que viene mientras la gente elige.
import { precarga as nave } from './nave/Escena.js';
import { precargaCocina } from './cocina/Escena.js';
export const precarga = (chars, mundo = 'nave') => (mundo === 'cocina' ? precargaCocina : nave)(chars);
