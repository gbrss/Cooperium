// La cabeza de Lata en la cocina: mira los pedidos, piensa qué falta y va por el siguiente paso.
import { PUESTOS, DE, SUELO, cajaDe } from './mapa.js';
import { guiar, lugar, ruta } from './movimiento.js';
import { RECETAS, crudo, preparado, base, esPlato, contenido, servido, junta, cabe, recetaDe } from './recetas.js';

const resta = (l, x) => { const i = l.indexOf(x); if (i >= 0) l.splice(i, 1); return i >= 0; };
/** Ordena el trabajo: qué se entrega, qué olla espera plato y qué ingredientes faltan. Se calcula una vez por instante. */
export function analiza(S) {
  if (S._a?.t === S.t) return S._a;
  const A = { t: S.t, entregar: [], servir: [], faltas: [], ensaladas: [] }, act = S.activos, arde = id => S.fuegos.some(f => f.st === id);
  const listos = [...PUESTOS.flatMap(q => servido(S.e[q.id].i) ? [{ r: servido(S.e[q.id].i), st: q.id }] : []), ...act.flatMap(p => servido(p.carga) ? [{ r: servido(p.carga), p: p.id }] : [])];
  const fuegos = [...DE.olla, ...DE.horno].filter(q => !arde(q.id)).map(q => ({ q, c: [...S.e[q.id].c], l: S.e[q.id].l, libre: 1 }));
  const medios = [...PUESTOS.flatMap(q => { const c = S.e[q.id].i; return esPlato(c) && !servido(c) && contenido(c) ? [{ c, st: q.id }] : []; }), ...act.flatMap(p => esPlato(p.carga) && !servido(p.carga) && contenido(p.carga) ? [{ c: p.carga, p: p.id }] : [])];
  for (const f of fuegos) if (f.c.length === 2) { const r = recetaDe(f.q.tipo, f.c); f.r = r; }
  for (const o of [...S.pedidos].sort((a, b) => a.t - b.t)) {
    const R = RECETAS[o.r], k = listos.findIndex(l => l.r === o.r); if (k >= 0) { if (listos[k].st !== undefined) A.entregar.push({ st: listos[k].st, r: o.r }); listos.splice(k, 1); continue; }
    if (R.en === 'plato') { const m = medios.findIndex(m => R.de.includes(base(contenido(m.c)))); const falta = [...R.de]; let en = null; if (m >= 0) { resta(falta, base(contenido(medios[m].c))); en = medios[m]; medios.splice(m, 1); } A.ensaladas.push({ falta, en }); for (const i of falta) A.faltas.push({ i, st: 'plato', t: o.t }); continue; }
    let f = fuegos.find(f => f.libre && f.r === o.r); if (f) { f.libre = 0; A.servir.push({ st: f.q.id, l: f.l, p: S.e[f.q.id].p }); continue; }
    f = fuegos.find(f => f.libre && f.c.length === 1 && f.q.tipo === R.en && R.de.includes(f.c[0])) || fuegos.find(f => f.libre && !f.c.length && f.q.tipo === R.en);
    const falta = [...R.de]; if (f) { f.libre = 0; for (const i of f.c) resta(falta, i); for (const i of falta) A.faltas.push({ i, st: f.q.id, t: o.t }); }
    else for (const i of falta) A.faltas.push({ i, st: null, t: o.t }); // no hay olla libre: se adelanta el picado
  }
  // ollas que nadie pidió igual hay que vaciarlas, o se queman
  for (const f of fuegos) if (f.libre && f.c.length === 2) A.servir.push({ st: f.q.id, l: f.l, p: S.e[f.q.id].p, sobra: 1 });
  // lo que ya está en camino
  const hay = [...PUESTOS.flatMap(q => { const c = S.e[q.id].i; return c && !esPlato(c) ? [{ i: base(c), c, st: q.id }] : []; }), ...act.flatMap(p => p.carga && (crudo(p.carga) || preparado(p.carga)) ? [{ i: base(p.carga), c: p.carga, p: p.id }] : [])];
  // primero cuenta lo que alguien ya lleva picado, después lo picado en los mesones y al final lo crudo
  hay.sort((a, b) => (crudo(a.c) - crudo(b.c)) || ((a.st !== undefined) - (b.st !== undefined)));
  A.faltas.sort((a, b) => (a.st === null) - (b.st === null));
  for (const f of A.faltas) { const k = hay.findIndex(h => h.i === f.i); if (k >= 0) { f.de = hay[k]; hay.splice(k, 1); } }
  A.sobras = hay; return (S._a = A);
}

const costo = (p, q) => { const [x, y] = lugar(q, p.x, p.y); return ruta(p.x, p.y, x, y).costo / 300; };
const cercano = (p, l) => l.map(q => [costo(p, q), q]).sort((a, b) => a[0] - b[0])[0]?.[1];

/** Con algo en las manos: dónde va. */
function llevar(S, p, A, otros) {
  const c = p.carga, arde = id => S.fuegos.some(f => f.st === id), va = id => otros.some(q => q.bot?.meta?.st === id && q.carga), vacio = t => DE[t].filter(q => !S.e[q.id].i && !arde(q.id) && !va(q.id)), pon = () => { const q = cercano(p, vacio('meson')) || cercano(p, vacio('tabla').filter(() => !esPlato(c))); return q ? { q: 'pon', st: q.id } : { q: 'pon', st: DE.basura[0].id }; };
  if (c === 'extintor') { const f = S.fuegos.map(f => PUESTOS[f.st]); return f.length ? { q: 'apagar', st: cercano(p, f).id, fuego: 1 } : { q: 'colgar', st: DE.extintor[0].id }; }
  if (c.startsWith('sucio')) return { q: 'remojar', st: DE.fregadero[0].id };
  const r = servido(c); if (r) return S.pedidos.some(o => o.r === r) ? { q: 'entregar', st: DE.ventana[0].id } : S.pedidos.length + 1 < 3 && vacio('meson').length > 1 ? pon() : { q: 'botar', st: DE.basura[0].id };
  if (esPlato(c)) {
    const s = A.servir.filter(s => !otros.some(q => q.bot?.meta?.q === 'servir' && q.bot.meta.st === s.st)).sort((a, b) => b.l - a.l || b.p - a.p)[0]; if (s && !contenido(c) && (s.l || s.p > .45)) return { q: 'servir', st: s.st, espera: !s.l };
    const i = PUESTOS.filter(q => S.e[q.id].i && junta(c, S.e[q.id].i)); if (i.length && (contenido(c) || A.ensaladas.length)) return { q: 'juntar', st: cercano(p, i).id };
    if (!contenido(c) && s) return { q: 'servir', st: s.st, espera: 1 }; if (!contenido(c)) return A.ensaladas.length ? pon() : { q: 'devolver', st: DE.platos[0].id }; return pon();
  }
  if (crudo(c)) { const t = cercano(p, vacio('tabla')); return t ? { q: 'poner', st: t.id } : pon(); }
  // picado o masa: a la olla que lo espera, al plato que lo espera, o al mesón
  const f = A.faltas.find(f => f.de?.p === p.id) || A.faltas.find(f => f.i === base(c)); if (typeof f?.st === 'number' && cabe(PUESTOS[f.st].tipo, S.e[f.st].c, base(c)) && !S.e[f.st].l) return { q: 'echar', st: f.st };
  const pl = PUESTOS.filter(q => junta(S.e[q.id].i, c)); if (f?.st === 'plato' && pl.length) return { q: 'juntar', st: cercano(p, pl).id };
  if (!f && A.sobras.length > 4) return { q: 'botar', st: DE.basura[0].id }; return pon();
}
/** Con las manos libres: el trabajo más útil. */
function buscar(S, p, A, otros) {
  const o = [], lleva = f => otros.filter(q => f(q.carga)).length, tomado = (q, st) => otros.some(r => r.bot?.meta && r.bot.meta.q === q && r.bot.meta.st === st), haciendo = st => otros.some(r => r.hace?.id === st && r.hace.q !== 'levantar'), pone = (q, st, u, x = {}) => { if (!tomado(q, st)) o.push({ q, st, u, ...x }); };
  for (const q of otros) if (q.caido && !otros.some(r => r.bot?.meta?.q === 'levantar' && r.bot.meta.id === q.id)) o.push({ q: 'levantar', id: q.id, x: q.x, y: q.y, u: 96 });
  if (S.fuegos.length && S.ext && !tomado('extintor', 3)) pone('extintor', DE.extintor[0].id, 94); const suelto = S.suelo.find(s => s.c === 'extintor'); if (S.fuegos.length && suelto) o.push({ q: 'recoger', id: suelto.id, x: suelto.x, y: suelto.y, u: 93 });
  for (const g of S.gaviotas) if (g.e === 1 && !tomado('gaviota', g.st)) pone('gaviota', g.st, S.e[g.st].i ? 82 : 40);
  for (const e of A.entregar) pone('tomar', e.st, 90);
  // con una persona al lado, Lata prepara y deja que ella sirva; solo se mete si algo se va a perder
  const ayuda = p.char === 'lata' && otros.some(q => !q.bot), prisa = !ayuda || A.servir.some(s => S.e[s.st].t > .5) || S.pedidos.some(o => o.t < 15000);
  if (ayuda && !prisa) for (let i = o.length - 1; i >= 0; i--) if (o[i].q === 'tomar') o.splice(i, 1);
  const platos = lleva(c => c === 'plato') + otros.filter(q => q.bot?.meta?.q === 'plato').length, urge = A.servir.filter(s => s.l || s.p > .5).length + (A.ensaladas.some(e => !e.en && e.falta.some(i => PUESTOS.some(q => S.e[q.id].i === i + '+'))) ? 1 : 0);
  if (prisa && S.limpios > 0 && urge > platos) o.push({ q: 'plato', st: DE.platos[0].id, u: 86 });
  // platos a medio llenar que ya se pueden completar
  if (prisa) for (const e of A.ensaladas) if (e.en?.st !== undefined && e.falta.some(i => PUESTOS.some(q => S.e[q.id].i === i + '+'))) pone('tomar', e.en.st, 84);
  for (const f of A.faltas) {
    const d = f.de; if (!d) continue; if (d.st === undefined) continue; const t = PUESTOS[d.st].tipo;
    if (crudo(d.c)) { if (t === 'tabla') { if (!haciendo(d.st)) pone('picar', d.st, 72 + (typeof f.st === 'number' ? 4 : 0)); } else if (DE.tabla.some(q => !S.e[q.id].i)) pone('tomar', d.st, 60); }
    else if (typeof f.st === 'number' && !S.e[f.st].l) pone('tomar', d.st, 78); else if (f.st === null && t === 'tabla' && DE.meson.filter(q => !S.e[q.id].i).length > 1) pone('tomar', d.st, 34);
  }
  for (const q of DE.tabla) { const c = S.e[q.id].i; if (crudo(c) && !haciendo(q.id)) pone('picar', q.id, 44); else if (c && !crudo(c) && !DE.tabla.some(t => !S.e[t.id].i)) pone('tomar', q.id, 50); }
  const tablas = DE.tabla.filter(q => !S.e[q.id].i).length - lleva(c => crudo(c)) - otros.filter(q => q.bot?.meta?.q === 'sacar').length;
  for (const f of A.faltas) { if (f.de) continue; const c = cajaDe(f.i), ya = otros.filter(q => q.bot?.meta?.q === 'sacar' && q.bot.meta.st === c.id).length, faltan = A.faltas.filter(x => !x.de && x.i === f.i).length; if (ya >= faltan) continue; if (f.i === 'masa' ? typeof f.st === 'number' : tablas > 0) o.push({ q: 'sacar', st: c.id, u: typeof f.st === 'number' ? 66 : f.st === 'plato' ? 63 : 46 }); }
  if (S.sucios > 0 && !tomado('sucios', DE.retorno[0].id)) o.push({ q: 'sucios', st: DE.retorno[0].id, u: S.limpios + S.fregar < 1 ? 92 : S.limpios < 2 ? 70 : 38 }); if (S.fregar > 0 && !haciendo(DE.fregadero[0].id)) pone('lavar', DE.fregadero[0].id, S.limpios < 1 ? 91 : S.limpios < 2 ? 68 : 36);
  for (const q of DE.meson) { const c = S.e[q.id].i; if (servido(c) && !S.pedidos.some(o => o.r === servido(c)) && DE.meson.every(m => S.e[m.id].i)) pone('tomar', q.id, 30); }
  return o;
}
const HOLA = { picar: 1, lavar: 1, levantar: 1, apagar: 1 };

/** Devuelve la palanca [x, y] y aprieta el botón cuando corresponde. */
export function pensar(S, p, ms) {
  const B = p.bot; B.t -= ms; if (p.caido) { B.meta = null; return [0, 0]; }
  if (S.fase === 'enlace') { if (p.hace) return [0, 0]; const L = S.activos, l = S.luces.find(l => l.id === B.luz && !l.q) || S.luces.filter(l => !l.q && !L.some(q => q !== p && ((q.bot && q.bot.luz === l.id) || (!q.bot && Math.hypot(q.x - l.x, q.y - l.y) < 95)))).sort((a, b) => ruta(p.x, p.y, a.x, a.y).costo - ruta(p.x, p.y, b.x, b.y).costo)[0]; if (!l) return [0, 0]; B.luz = l.id; if (Math.hypot(p.x - l.x, p.y - l.y) < 30) { S.accion(p.id, true); return [0, 0]; } return guiar(p, l.x, l.y, 22); }
  if (p.hace) { B.trabado = 0; return [0, 0]; }
  const A = analiza(S), otros = S.activos.filter(q => q !== p);
  if (B.orden) { const o = B.orden; B.orden = null; const h = S.activos.find(q => !q.bot); if (o.q === 'ven' && h) B.ven = S.t + 4500; else if (PUESTOS[o.id]) B.manda = { st: o.id, h: S.t + 14000 }; B.meta = null; B.t = 0; }
  if (B.ven > S.t) { const h = S.activos.find(q => !q.bot); return h ? guiar(p, h.x + (p.x < h.x ? -80 : 80), h.y, 26) : [0, 0]; }
  // cambia de idea solo al terminar el paso o cada cierto rato
  if (!B.meta || B.t <= 0 || B.con !== p.carga) {
    let m; const antes = B.meta;
    if (p.carga) m = llevar(S, p, A, otros);
    else {
      const l = buscar(S, p, A, otros); if (B.manda) { if (B.manda.h < S.t) B.manda = null; else for (const x of l) if (x.st === B.manda.st) x.u += 200; }
      m = l.map(x => ({ ...x, s: x.u - (x.x === undefined ? costo(p, PUESTOS[x.st]) : ruta(p.x, p.y, x.x, x.y).costo / 300) * 7 + (antes && antes.q === x.q && antes.st === x.st ? 9 : 0) })).sort((a, b) => b.s - a.s)[0] || null;
      if (!m && B.manda) m = PUESTOS[B.manda.st].tipo === 'caja' && S.hay.includes(PUESTOS[B.manda.st].ing) ? { q: 'sacar', st: B.manda.st } : null;
    }
    if (!m || m.q !== antes?.q || m.st !== antes?.st) { B.piensa = B.lento ?? 300; B.trabado = 0; } B.meta = m; B.con = p.carga; B.t = 700;
  }
  if (B.piensa > 0) { B.piensa -= ms; return [0, 0]; }
  const m = B.meta; if (!m) { const h = otros.find(q => !q.bot); return h && Math.hypot(h.x - p.x, h.y - p.y) > 260 ? guiar(p, h.x + (p.x < h.x ? -120 : 120), h.y, 60) : [0, 0]; }
  const q = m.x === undefined ? PUESTOS[m.st] : null, [x, y] = q ? lugar(q, p.x, p.y) : [m.x, m.y], cerca = m.fuego ? 70 : m.q === 'levantar' ? 60 : 16;
  if (Math.hypot(p.x - x, p.y - y) <= cerca + 8) {
    if (m.espera && !S.e[m.st].l && S.e[m.st].c.length === 2) return [0, 0];
    const o = S.objetivo(p); B.trabado = (B.trabado || 0) + ms;
    if (o && o.hacer !== 'nada' && o.hacer !== 'dejar' && (q ? o.id === m.st || m.fuego || o.hacer === 'espantar' : true)) { const antes = p.carga; S.accion(p.id, true); if (B.manda?.st === m.st) B.manda = null; if (!p.hace) { B.meta = null; B.con = p.carga; B.piensa = antes === p.carga ? 200 : (B.lento ?? 300) * .5; } return [0, 0]; }
    if (B.trabado > 900) { B.meta = null; B.trabado = 0; if (p.carga && !esPlato(p.carga)) { const l = DE.meson.find(k => !S.e[k.id].i); if (!l) S.dejar(p); } } return guiar(p, x, y, 5);
  }
  return guiar(p, x, y, cerca);
}
export { HOLA, SUELO };
