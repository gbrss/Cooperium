import test from 'node:test';
import assert from 'node:assert/strict';
import { Cocina } from '../shared/cocina/simulacion.js';
import { NIVELES, ORDEN, TESOROS } from '../shared/cocina/niveles.js';
import { RECETAS, INGREDIENTES, recetaDe, junta, servido, cabe } from '../shared/cocina/recetas.js';
import { PUESTOS, LUCES, SUELO } from '../shared/cocina/mapa.js';
import { choca, lugar, ruta } from '../shared/cocina/movimiento.js';
import { LISTA } from '../shared/personajes.js';
import { MUNDOS, TODAS, mundoDe, despuesDe, antesDe, minimo, estrellasDe, tiempoEstrella } from '../shared/mundos.js';
import { crear, revivir, premios } from '../shared/partidas.js';

const equipo = (n, bot = 1) => LISTA.slice(0, n).map((char, i) => ({ id: i + 1, char, nick: char, bot }));
const juega = (nivel, n, semilla, suave = false) => { const s = new Cocina({ nivel, semilla, gente: equipo(n), suave }); for (let i = 0; i < 20 * 60 * 15 && !s.fin; i++) { s.tick(50); s.vaciar(); } return s; };

test('cada receta se puede preparar y servir', () => {
  for (const r in RECETAS) { const { en, de } = RECETAS[r]; assert.equal(recetaDe(en, de), r); assert.ok(de.every(i => INGREDIENTES[i])); assert.ok(cabe(en, [de[0]], de[1])); }
  assert.equal(servido(junta(junta('plato', 'tomate+'), 'lechuga+')), 'ensalada'); assert.equal(junta('plato', 'tomate'), null, 'sin picar no va al plato'); assert.equal(junta('plato:sopa', 'tomate+'), null);
});
test('a todo puesto se llega caminando', () => {
  for (const q of PUESTOS) { const [x, y] = lugar(q, 600, 950); assert.ok(!choca(x, y), 'puesto ' + q.id); assert.ok(x >= SUELO.x0 && x <= SUELO.x1 && y >= SUELO.y0 && y <= SUELO.y1, 'puesto ' + q.id); assert.ok(Number.isFinite(ruta(600, 950, x, y).costo)); }
  for (const l of LUCES) assert.ok(!choca(l.x, l.y)); assert.equal(LUCES.length, 8);
});
test('la misma semilla da el mismo servicio', () => { const a = juega('c4', 4, 77), b = juega('c4', 4, 77); assert.deepEqual(a.fin, b.fin); assert.deepEqual(a.foto(), b.foto()); });
test('toda misión de la cocina termina, de 1 a 8 robots', () => { for (const nivel of ORDEN) for (const n of [1, 2, 5, 8]) { const s = juega(nivel, n, 5 + n); assert.ok(s.fin, `${nivel} con ${n}`); assert.ok(s.fin.casco >= 0 && s.fin.casco <= 100); assert.ok(!s.fin.gano || s.fin.seg > minimo(nivel), `${nivel} con ${n} en ${s.fin.seg}`); } });
test('un equipo atento gana, y sin nadie cocinando se acaba la paciencia', () => {
  let g = 0; for (let k = 1; k <= 8; k++) if (juega('c1', 3, k * 13).fin.gano) g++; assert.ok(g >= 7, `ganaron ${g} de 8`);
  const s = new Cocina({ nivel: 'c2', semilla: 3, gente: equipo(3, 0) }); for (let i = 0; i < 20 * 900 && !s.fin; i++) s.tick(50); assert.equal(s.fin.gano, false);
});
test('el turno sin fin siempre termina', () => { const s = juega('clibre', 2, 21); assert.ok(s.fin && s.fin.libre && s.fin.km > 0); });
test('un servicio se puede guardar a medias y seguir igual', () => { const s = crear({ nivel: 'c5', semilla: 9, gente: equipo(4) }); for (let i = 0; i < 900; i++) s.tick(50); s.vaciar(); const c = revivir(s.congelar()); for (let i = 0; i < 600; i++) { s.tick(50); c.tick(50); } assert.deepEqual(c.foto(), s.foto()); });
test('en la cocina tampoco se acepta un salto imposible', () => { const s = new Cocina({ nivel: 'c1', semilla: 1, gente: equipo(1, 0) }); for (let i = 0; i < 20; i++) s.tick(50); const p = s.jug.get(1); assert.equal(s.mover(1, p.x + 6, p.y, 0, -1, 1, 1), true); assert.equal(s.mover(1, 200, 1060, 0, -1, 1, 1), false); assert.equal(s.mover(1, NaN, p.y, 0, -1, 1, 1), false); });
test('de tomate a plato servido, paso a paso', () => {
  const s = new Cocina({ nivel: 'c1', semilla: 4, gente: equipo(1, 0) }), p = s.jug.get(1), en = id => { [p.x, p.y] = lugar(PUESTOS[id], p.x, p.y); }, toca = id => { en(id); s.accion(1, true); s.accion(1, false); }, espera = ms => { for (let i = 0; i < ms / 50; i++) s.tick(50); };
  for (let k = 0; k < 2; k++) { toca(17); assert.equal(p.carga, 'tomate'); toca(6); s.accion(1, true); espera(1700); s.accion(1, false); assert.equal(s.e[6].i, 'tomate+'); toca(6); toca(0); assert.equal(s.e[0].c.length, k + 1); }
  espera(8800); assert.equal(s.e[0].l, 1); toca(12); toca(0); assert.equal(p.carga, 'plato:sopa'); toca(4); assert.equal(p.carga, null); assert.equal(s.servidos, 1);
});
test('una olla olvidada se incendia y el extintor la salva', () => {
  const s = new Cocina({ nivel: 'c1', semilla: 4, gente: equipo(1, 0) }), p = s.jug.get(1), en = id => { [p.x, p.y] = lugar(PUESTOS[id], p.x, p.y); }; s.e[0].c = ['tomate', 'tomate']; for (let i = 0; i < 20 * 40 && !s.fuegos.length; i++) s.tick(50); assert.equal(s.fuegos.length, 1);
  en(3); s.accion(1, true); s.accion(1, false); assert.equal(p.carga, 'extintor'); en(0); s.accion(1, true); for (let i = 0; i < 30; i++) s.tick(50); assert.equal(s.fuegos.length, 0);
});
test('los mundos no mezclan misiones ni tesoros', () => {
  assert.equal(new Set(TODAS).size, 10); assert.equal(mundoDe('c3').id, 'cocina'); assert.equal(mundoDe('clibre').id, 'cocina'); assert.equal(mundoDe('libre').id, 'nave'); assert.equal(despuesDe('n5'), null); assert.equal(antesDe('c1'), null); assert.equal(despuesDe('c4'), 'c5');
  assert.equal(new Set(ORDEN.map(n => NIVELES[n].tesoro)).size, 5); for (const n of ORDEN) assert.ok(TESOROS[NIVELES[n].tesoro]); for (const m of Object.values(MUNDOS)) assert.equal(m.tesoros.length, 5);
  assert.equal(estrellasDe('c1', true, 80, tiempoEstrella('c1')), 3); assert.equal(estrellasDe('c1', true, 20, 999), 1);
});
test('cada uno recibe su título', () => { for (const n of ['n2', 'c2']) { const s = crear({ nivel: n, semilla: 8, gente: equipo(5) }); for (const p of s.jug.values()) p.e.camino = 9000; const t = premios([...s.jug.values()], n); assert.equal(Object.keys(t).length, 5); for (const k in t) assert.ok(t[k][0] && t[k][1]); } });
