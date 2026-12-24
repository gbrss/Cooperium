import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { frases } from '../src/historia/frases.js';
import { idVoz, RUTA_VOZ } from '../src/juego/voz-id.js';

const carpeta = new URL('../public' + RUTA_VOZ, import.meta.url);

test('cada frase del juego tiene su voz grabada', () => {
  const faltan = frases().filter(([q, t]) => !existsSync(new URL(idVoz(q, t) + '.mp3', carpeta)));
  assert.deepEqual(faltan, [], 'corre «npm run voces -- --nuevas»');
});

test('la lista para jugar sin conexión está al día', () => {
  const lista = JSON.parse(readFileSync(new URL('lista.json', carpeta), 'utf8'));
  assert.deepEqual(lista, [...new Set(frases().map(([q, t]) => idVoz(q, t)))].sort());
});

test('el modo sin conexión guarda las voces de la misma carpeta', () => {
  assert.ok(readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8').includes(`"${RUTA_VOZ}"`));
});
