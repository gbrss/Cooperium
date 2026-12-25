import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { PALABRAS, CODIGO, aCodigo } from '../shared/palabras.js';
import { limpiarApodo } from '../shared/apodo.js';
import { LOGROS, CASCOS, BROCHES, logrosDe, abreCasco, abreBroche } from '../shared/logros.js';
import { PERSONAJES, LISTA, DUPLAS } from '../shared/personajes.js';
import { TESOROS } from '../shared/mundos.js';
import { GUION } from '../src/historia/guion.js';

const hay = r => assert.ok(existsSync(new URL('../public' + r, import.meta.url)), 'falta ' + r);
test('las palabras de sala sirven y no se repiten', () => { assert.equal(new Set(PALABRAS).size, PALABRAS.length); assert.ok(PALABRAS.length > 250); for (const p of PALABRAS) assert.match(p, CODIGO); });
test('se puede escribir la palabra con tildes, espacios o minúsculas', () => { assert.equal(aCodigo(' volcán '), 'VOLCAN'); assert.equal(aCodigo('pingüino'), 'PINGUINO'); });
test('los apodos se limpian y las groserías no pasan', () => {
  for (const n of ['Yani', 'Ana y Leo', 'J J', 'Tito!', 'Copito', 'Computadora']) assert.equal(limpiarApodo(n), n); assert.equal(limpiarApodo('  Pepe   <b>7</b> '), 'Pepe b7b');
  for (const n of ['', 'x', '...', 'PUTA', 'p u t a', 'p.u.t.a', 'm1erda', 'hitler']) assert.equal(limpiarApodo(n), '', n); assert.ok(limpiarApodo('a'.repeat(40)).length <= 14);
});
test('los logros se entregan cuando corresponde', () => {
  const yo = { char: 'miga', on: true }, base = { gano: true, libre: false, nivel: 'n1', casco: 96, combo: 3, gente: [yo, { char: 'trigo', on: true }] }, da = (r, o = {}) => logrosDe({ r: { ...base, ...r }, yo, st: {}, modo: 'coop', ...o });
  assert.deepEqual(da({}).sort(), ['despegue', 'dupla-miga', 'impecable']); assert.ok(!da({}, { modo: 'solo' }).includes('dupla-miga')); assert.ok(!da({ gano: false }).length); assert.ok(da({ combo: 10 }).includes('onda')); assert.ok(da({}, { st: { sacos: 50 } }).includes('barista')); assert.ok(da({ nivel: 'n5' }).includes('fragmento'));
});
test('los logros de un mundo no se cuelan en el otro', () => {
  const yo = { char: 'miga', on: true }, da = r => logrosDe({ r: { gano: true, libre: false, casco: 96, combo: 3, gente: [yo], ...r }, yo, st: {}, modo: 'solo' });
  assert.deepEqual(da({ nivel: 'c1' }).sort(), ['servicio', 'sinqueja']); assert.ok(da({ nivel: 'c5' }).includes('tomate')); assert.ok(!da({ nivel: 'c5' }).includes('fragmento')); assert.ok(da({ nivel: 'clibre', libre: true, km: 30 }).includes('sinfin')); assert.ok(!da({ nivel: 'libre', libre: true, km: 30 }).includes('sinfin'));
  const todo = n => Object.fromEntries(['1', '2', '3', '4', '5'].map(k => [n + k, { e: 3 }])), g = logrosDe({ r: { gano: true, nivel: 'c5', casco: 50, combo: 1, gente: [yo] }, yo, st: {}, modo: 'solo', avance: { solo: todo('c') }, tesoros: ['cuchara', 'pocillo', 'batidor', 'receta', 'campanita'] }); for (const l of ['latachef', 'cordon', 'cajon']) assert.ok(g.includes(l), l); for (const l of ['lata', 'quince', 'red']) assert.ok(!g.includes(l), l);
});
test('cascos y broches se abren con lo que piden', () => { assert.ok(abreCasco('burbuja', 0)); assert.ok(!abreCasco('galaxia', 14)); assert.ok(abreCasco('galaxia', 15)); assert.ok(!abreCasco('inventado', 99)); assert.ok(abreBroche('luz', [])); assert.ok(!abreBroche('arcoiris', [])); assert.ok(abreBroche('arcoiris', ['quince'])); });
test('cada personaje tiene su dupla y todas sus imágenes', () => { assert.equal(LISTA.length, 8); assert.equal(DUPLAS.flat().length, 8); for (const c of LISTA) { assert.equal(PERSONAJES[PERSONAJES[c].dupla].dupla, c); for (const r of [`/img/p/${c}.webp`, `/img/p/${c}-ojos.webp`, `/img/p/${c}-feliz.webp`, `/img/hab/${c}.webp`, `/img/tok/${c}.webp`, `/img/juego/${c}.webp`, `/og/${c}.jpg`]) hay(r); } });
test('todo lo que se gana tiene dibujo', () => { for (const l in LOGROS) hay(`/img/logros/${l}.webp`); for (const t in TESOROS) hay(`/img/tesoros/${t}.webp`); for (const c in CASCOS) hay(`/img/cascos/${c}.webp`); for (const b in BROCHES) if (BROCHES[b].logro) assert.ok(LOGROS[BROCHES[b].logro]); });
test('la historia tiene quien la diga y dónde pasa', () => { for (const n in GUION) for (const p of Object.values(GUION[n])) for (const e of p) { hay(`/img/escenas/${e.e}.webp`); for (const l of e.l) { assert.ok(!l.q || PERSONAJES[l.q] || l.q === 'lata', l.q); assert.ok(l.t.length > 1 && l.t.length < 170, l.t); } } });
