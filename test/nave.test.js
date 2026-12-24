import test from 'node:test';
import assert from 'node:assert/strict';
import { Nave, premios } from '../shared/nave/simulacion.js';
import { NIVELES, ORDEN, estrellasDe, tiempoEstrella, TESOROS } from '../shared/nave/niveles.js';
import { LISTA } from '../shared/personajes.js';
import { CUBIERTAS } from '../shared/nave/mapa.js';

const equipo = (n, bot = 1) => LISTA.slice(0, n).map((char, i) => ({ id: i + 1, char, nick: char, bot }));
const juega = (nivel, n, semilla, suave = false) => { const s = new Nave({ nivel, semilla, gente: equipo(n), suave }); for (let i = 0; i < 20 * 60 * 12 && !s.fin; i++) { s.tick(50); s.vaciar(); } return s; };

test('la misma semilla da la misma partida', () => {
  const a = juega('n3', 4, 77), b = juega('n3', 4, 77);
  assert.deepEqual(a.fin, b.fin); assert.deepEqual(a.foto(), b.foto());
});
test('toda misión termina, de 1 a 8 robots', () => {
  for (const nivel of ORDEN) for (const n of [1, 2, 5, 8]) { const s = juega(nivel, n, 5 + n); assert.ok(s.fin, `${nivel} con ${n}`); assert.equal(typeof s.fin.gano, 'boolean'); assert.ok(s.fin.casco >= 0 && s.fin.casco <= 100); }
});
test('un equipo de robots atentos gana la primera misión', () => {
  let g = 0; for (let k = 1; k <= 10; k++) if (juega('n1', 3, k * 13).fin.gano) g++; assert.ok(g >= 9, `ganaron ${g} de 10`);
});
test('el modo tranquilo es más fácil', () => {
  const casco = suave => { let c = 0; for (let k = 1; k <= 12; k++) c += juega('n4', 2, k * 31, suave).fin.casco; return c; };
  assert.ok(casco(true) > casco(false));
});
test('sin nadie trabajando, la nave no llega', () => assert.equal((() => { const s = new Nave({ nivel: 'n2', semilla: 3, gente: equipo(3, 0) }); for (let i = 0; i < 20 * 900 && !s.fin; i++) s.tick(50); return s.fin.gano; })(), false));
test('se puede guardar a mitad de camino y seguir igual', () => {
  const s = new Nave({ nivel: 'n5', semilla: 9, gente: equipo(4) }); for (let i = 0; i < 900; i++) s.tick(50); s.vaciar();
  const c = Nave.revivir(s.congelar()); for (let i = 0; i < 600; i++) { s.tick(50); c.tick(50); } assert.deepEqual(c.foto(), s.foto());
});
test('no se acepta un salto imposible', () => {
  const s = new Nave({ nivel: 'n1', semilla: 1, gente: equipo(1, 0) }); for (let i = 0; i < 20; i++) s.tick(50); const p = s.jug.get(1), x = p.x;
  assert.equal(s.mover(1, x + 6, p.y, p.d, -1, 1, 1), true); assert.equal(s.mover(1, 300, 430, 0, -1, 1, 1), false); assert.equal(s.mover(1, NaN, p.y, p.d, -1, 1, 1), false); assert.ok(Math.abs(p.x - x) < 10);
});
test('quien sale suelta lo que llevaba y puede volver', () => {
  const s = new Nave({ nivel: 'n1', semilla: 1, gente: equipo(2, 0) }); s.jug.get(2).carga = 'extintor'; const antes = s.cosas.length; s.salir(2); assert.equal(s.activos.length, 1); assert.equal(s.cosas.length, antes + 1); s.entrar({ id: 2, char: 'trigo' }); assert.equal(s.activos.length, 2);
});
test('las estrellas piden llegar, cuidar el casco y no demorarse', () => {
  const t = tiempoEstrella('n1'); assert.equal(estrellasDe('n1', false, 100, 10), 0); assert.equal(estrellasDe('n1', true, 20, t + 9), 1); assert.equal(estrellasDe('n1', true, 80, t + 9), 2); assert.equal(estrellasDe('n1', true, 80, t), 3);
});
test('cada misión esconde un tesoro que existe', () => { for (const n of ORDEN) assert.ok(TESOROS[NIVELES[n].tesoro], n); assert.equal(new Set(ORDEN.map(n => NIVELES[n].tesoro)).size, 5); });
test('hay un premio para cada persona', () => { const s = juega('n2', 8, 4), p = premios(s.fin.gente); for (const g of s.fin.gente) assert.equal(p[g.id].length, 2); });
test('los repuestos aparecen solo si Ola está a bordo, y reparan el casco', () => {
  const con = new Nave({ nivel: 'n1', semilla: 6, gente: [{ id: 1, char: 'ola' }] }), sin = new Nave({ nivel: 'n1', semilla: 6, gente: [{ id: 1, char: 'miga' }] });
  for (let i = 0; i < 20 * 16; i++) { con.tick(50); sin.tick(50); } assert.ok(con.halla); assert.equal(sin.halla, null); assert.equal(sin.foto().w, 0);
  con.casco = 50; const p = con.jug.get(1); Object.assign(p, { x: con.halla.x, d: con.halla.d, y: CUBIERTAS[con.halla.d].y, esc: -1 }); con.vaciar(); con.tick(50); assert.ok(con.casco > 56); assert.ok(con.vaciar().some(e => e.e === 'hallazgo'));
});
