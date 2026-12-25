// Genera todas las imágenes del sitio a partir de los dibujos. Uso: npm run arte [parte...]
import sharp from 'sharp';
import { readdirSync, statSync } from 'node:fs';
import { raiz, pintar, suelto, lamina, diferencia, guardar, json, caja } from './taller.mjs';
import { capas, resetIds, g, flat, rrect, ell, vol, blob, ground, svg } from './dibujo/core.mjs';
import * as A from './dibujo/cast.mjs';
import * as N from './dibujo/nave.mjs';
import { casco, CASCOS, CABEZA } from './dibujo/cascos.mjs';
import { ANCHO, ALTO } from '../shared/nave/mapa.js';
import * as M from './dibujo/worlds.mjs';
import * as P from './dibujo/props.mjs';
import * as K from './dibujo/cocina.mjs';
import { ANCHO as KA, ALTO as KH } from '../shared/cocina/mapa.js';
import { habitat } from './dibujo/habitat.mjs';
import { token } from './dibujo/icons.mjs';
import { logo, label } from './dibujo/logo.mjs';
import { fondo, CAPAS } from './dibujo/portada.mjs';
import { ESCENAS } from './dibujo/escenas.mjs';
import { medalla, fichaLata } from './dibujo/medallas.mjs';
import { LOGROS } from '../shared/logros.js';
import { PERSONAJES } from '../shared/personajes.js';

const { luz } = N, { PIN } = M;
const partes = process.argv.slice(2), toca = p => !partes.length || partes.includes(p);
const NOMBRES = Object.keys(A.CAST), MOOD = { aji: 'ring', cielo: 'scared' };
const t0 = Date.now(), di = (...m) => console.log(((Date.now() - t0) / 1000).toFixed(1) + 's', ...m);

/* Personajes animables para el juego */
if (toca('juego')) {
  const fichas = {};
  for (const n of [...NOMBRES, 'lata']) {
    resetIds();
    const f = A.CAST[n] || A[n], op = n === 'aji' ? { pico: '#f08a4b' } : n === 'nube' ? { brolly: 0 } : n === 'pomelo' ? { whisk: 0 } : n === 'boldo' ? {} : {};
    const base = capas(f({ ...op, mood: MOOD[n] || 'open' })), P = {}, zona = [-420, -700, 840, 840], k = .8;
    for (const c of ['fondo', 'piernaI', 'piernaD', 'plegada', 'frente', 'encima']) if (base[c]) P[c] = base[c];
    if (n !== 'lata') {
      for (const m of ['happy', 'scared', 'shut']) { if (m === MOOD[n]) continue; const d = await diferencia(base.frente, capas(f({ ...op, mood: m })).frente, zona, k); if (d) P['cara_' + m] = { ...d, x: zona[0] + d.left / k, y: zona[1] + d.top / k }; }
      CASCOS.forEach((t, i) => { const c = casco(n, t); if (!i) P.vidrio = c.atras; P['casco_' + t] = c.frente; });
    } else for (const [m, glow] of [['happy', '#8dff9e'], ['scared', '#ff8a7a']]) P['cara_' + m] = capas(A.lata({ glow })).frente;
    fichas[n] = await lamina(P, `img/juego/${n}.webp`, { k, q: 86, zona });
  }
  json('src/juego/laminas/personajes.json', fichas); di('personajes animables');
}
/* La nave y sus cosas */
if (toca('nave')) {
  resetIds(); const k = 1.4, vb = [0, 0, ANCHO, ALTO];
  const [a, h, m] = await Promise.all([N.nave(), N.huecos(), N.marcos()].map(s => pintar(s, vb, k).png().toBuffer()));
  await guardar(sharp(await sharp(a).composite([{ input: h, blend: 'dest-out' }, { input: m }]).png().toBuffer()), 'img/juego/nave.webp', 84);
  const cosas = {
    saco: N.saco(), parche: N.parche(), extintor: N.extintor(), caja: N.caja(0, 0, 0), cajaRota: N.caja(0, 0, 1), grieta: N.grieta(), remiendo: N.remiendo(),
    roca0: N.roca(0), roca1: N.roca(1), roca2: N.roca(2), pelusa0: N.pelusa(0), pelusa1: N.pelusa(1), pelusa2: N.pelusa(2), pelusa3: N.pelusa(3), fragmento: N.fragmento(), llave: N.llave(), ...Object.fromEntries(Object.entries(N.GLOBOS).map(([n, f]) => [n, f()])),
    ...Object.fromEntries(Object.entries(N.TESOROS).map(([n, f]) => ['t_' + n, f()])),
  };
  const mapa = { cosas: await lamina(cosas, 'img/juego/cosas.webp', { k: 1, zona: [-140, -140, 280, 280], q: 88 }) };
  mapa.espacio = await lamina({ p0: N.planeta(0), p1: N.planeta(1), p2: N.planeta(2), p3: N.planeta(3), remolino: N.remolino() }, 'img/juego/espacio.webp', { k: .8, zona: [-440, -440, 880, 880], q: 84, ancho: 1500 });
  json('src/juego/laminas/nave.json', mapa); di('nave y cosas');
}
/* La cocina, lo que se cocina y el paisaje por donde camina la tortuga */
if (toca('cocina')) {
  resetIds(); const k = 1.4, vb = [-40, 0, KA + 80, KH + 20], [a, h, f, i] = await Promise.all([K.cocina(), K.huecoC(), K.frenteC(), K.isla()].map(s => pintar(s, vb, k).png().toBuffer()));
  await guardar(sharp(await sharp(a).composite([{ input: h, blend: 'dest-out' }]).png().toBuffer()), 'img/juego/cocina.webp', 82);
  const recorte = (b, x, y, w, h) => sharp(b).extract({ left: Math.round((x - vb[0]) * k), top: Math.round((y - vb[1]) * k), width: Math.round(w * k), height: Math.round(h * k) });
  await guardar(recorte(f, -10, 50, 1220, 400), 'img/juego/cocina-frente.webp', 84); await guardar(recorte(i, 316, 710, 568, 156), 'img/juego/cocina-isla.webp', 86);
  const zona = [-240, -330, 480, 480], mapa = { cosas: await lamina(K.COSAS_C(), 'img/juego/cocina-cosas.webp', { k: 1, zona, q: 88 }), afuera: await lamina({ cabeza: K.cabezaT(), pata: K.pataT(), cola: K.colaT(), ...Object.fromEntries(Object.entries(K.PAISAJE).map(([n, f]) => [n, f()])) }, 'img/juego/cocina-afuera.webp', { k: .9, zona, q: 84 }) };
  mapa.gorros = await lamina(Object.fromEntries([...NOMBRES, 'lata'].map(n => [n, K.gorro(n)])), 'img/juego/gorros.webp', { k: .8, q: 88 });
  json('src/juego/laminas/cocina.json', mapa);
  for (const n of ['sopa', 'crema', 'guiso', 'ensalada', 'empanada', 'pizza']) await suelto(K.PLATO[n](), `img/platos/${n}.webp`, { vb: [-50, -68, 100, 76], k: 1.6, q: 88 });
  for (const [n, f] of Object.entries(K.ING)) await suelto(f(), `img/platos/${n}.webp`, { vb: [-44, -78, 88, 88], k: 1, q: 88 });
  for (const [id, f] of Object.entries(K.TESOROS_C)) await suelto(f(), `img/tesoros/${id}.webp`, { vb: [-56, -56, 112, 112], k: 2, q: 88 });
  for (const [n, f] of Object.entries({ plato: K.PLATO.plato, olla: () => K.olla(K.BREW.sopa), cuchillo: K.cuchillo, gaviota: () => K.gaviota(0), rodante: K.rodante, sucio: K.GLOBOS_C.c_agua, gorro: () => K.gorro('ola'), fragmentoC: K.fragmentoC })) await suelto(f(), `img/cosas/${n}.webp`, { k: 2, q: 88 });
  await suelto(P.tortuga({ mood: 'open' }), 'img/tortuga.webp', { k: 1.6 });
  di('cocina');
}
/* Retratos grandes, con parches para pestañear y alegrarse */
if (toca('retratos')) {
  const R = {};
  for (const n of [...NOMBRES, 'lata']) {
    resetIds(); const f = A.CAST[n] || A[n], base = f(), vb = await caja(base), k = 2; await guardar(pintar(base, vb, k), `img/p/${n}.webp`, 88);
    R[n] = { w: vb[2], h: vb[3], x: vb[0], y: vb[1] };
    if (n !== 'lata') for (const [m, a] of [['shut', 'ojos'], ['happy', 'feliz']]) { const d = await diferencia(base, f({ mood: m }), vb, k); if (!d) continue; await guardar(sharp(d.buf), `img/p/${n}-${a}.webp`, 88); R[n][a] = [d.left / k, d.top / k, d.width / k, d.height / k].map(v => +v.toFixed(1)); }
  }
  json('src/datos/retratos.json', R); di('retratos');
}
/* Fondos, fichas y logotipo */
if (toca('sitio')) {
  resetIds(); const L = logo({ size: 146 });
  await suelto(L.s, 'img/logo.webp', { vb: [-12, -128, Math.ceil(L.w + 26), 166], k: 1.6, q: 90 });
  for (const n of NOMBRES) { const P = PERSONAJES[n]; await suelto(habitat(n, P.bg, P.deep), `img/hab/${n}.webp`, { vb: [0, 0, 420, 860], k: 1.5, q: 84 }); await suelto(token(n, P.c), `img/tok/${n}.webp`, { vb: [-51, -51, 102, 102], k: 1.5, q: 90 }); }
  await suelto(fichaLata(), 'img/tok/lata.webp', { vb: [-51, -51, 102, 102], k: 1.5, q: 90 });
  for (const id of Object.keys(LOGROS)) await suelto(medalla(id), `img/logros/${id}.webp`, { vb: [-68, -68, 136, 136], k: 1.6, q: 88 });
  for (const [id, f] of Object.entries(N.TESOROS)) await suelto(f(), `img/tesoros/${id}.webp`, { vb: [-56, -56, 112, 112], k: 2, q: 88 });
  for (const w of ['nave', 'cocina', 'castillo', 'mar', 'cumbre']) { resetIds(); await suelto(M[w](), `img/mundos/${w}.webp`, { vb: [0, 0, 920, 600], k: 1.3, q: 80 }); }
  await suelto(P.cafetera(), 'img/cafetera.webp', { k: 2 }); await suelto(P.cafetera({ flame: 0 }), 'img/cafetera-quieta.webp', { k: 2 });
  for (const [n, on] of [['0', [0, 0, 0, 0, 0]], ['1', [1, 0, 0, 0, 0]], ['01', [0, 1, 0, 0, 0]], ['11', [1, 1, 0, 0, 0]], ['5', [1, 1, 1, 1, 1]]]) await suelto(P.heart({ open: 11, on, glow: 0 }), `img/corazon-${n}.webp`, { vb: [-160, -170, 320, 300], k: 1.6 });
  resetIds(); await suelto(fondo(0), 'img/portada.webp', { vb: [0, 0, 920, 1040], k: 1.6, q: 80 });
  di('sitio');
}
if (toca('portada')) { const R = {}; for (const [n, [vb, f]] of Object.entries(CAPAS)) { resetIds(); const s = f(); R[n] = vb || await caja(s, [-300, -400, 1500, 1400]); await suelto(s, `img/portada/${n}.webp`, { vb: R[n], k: n === 'lomaAncha' ? 1.2 : 1.7, q: 84 }); } json('src/datos/portada.json', R); di('portada'); }
if (toca('cascos')) { const { conCasco } = await import('./dibujo/escenas.mjs'); for (const t of CASCOS) await suelto(conCasco('miga', { mood: 'happy' }, t), `img/cascos/${t}.webp`, { vb: [-124, -372, 248, 248], k: .9, q: 88 }); di('cascos'); }
if (toca('cosas')) { for (const [n, f] of Object.entries({ saco: N.saco, parche: N.parche, extintor: N.extintor, llave: N.llave, polizon: () => N.pelusa(0), roca: () => N.roca(0), fragmento: N.fragmento, cable: N.GLOBOS.b_cable, escudo: N.GLOBOS.b_escudo })) await suelto(f(), `img/cosas/${n}.webp`, { k: 2, q: 88 }); di('cosas'); }
if (toca('escenas')) { for (const [n, f] of Object.entries(ESCENAS)) if (!process.env.SOLO || process.env.SOLO.split(',').includes(n)) await suelto(f(), `img/escenas/${n}.webp`, { vb: [0, 0, 1200, 900], k: 1.2, q: 80 }); di('escenas'); }
/* Íconos de la app y vistas previas para compartir */
if (toca('compartir')) {
  resetIds();
  const marca = (r, m = 0) => { // las dos argollas enlazadas del logotipo
    const id = 'mk', R = 27, r0 = 16.5, a = -14.5, b = 14.5, aro = (x, c) => `<g fill-rule="evenodd" clip-rule="evenodd">${vol(ell(x, 0, R) + ell(x, 0, r0), c, { s: 4.6, r: 2.4 }).replace(/<path d="([^"]*)"(?![^>]*fill-rule)/g, '<path fill-rule="evenodd" clip-rule="evenodd" d="$1"')}</g>`, bo = (x, q, w) => `<path d="${ell(x, 0, q)}" fill="none" stroke="#2b1836" stroke-width="${w}"/>`;
    return `<radialGradient id="mf" cx=".5" cy=".36" r=".8"><stop offset="0" stop-color="#6a45a8"/><stop offset="1" stop-color="#2b1836"/></radialGradient>` + flat(rrect(-64, -64, 128, 128, r), 'url(#mf)') + g(luz(0, 0, 58, '#ffe9b0', .42) + aro(a, '#ff6b3d') + bo(b, R + 1.6, 3.4) + bo(b, r0 - 1.4, 3) + aro(b, '#19b5b0') + `<clipPath id="${id}"><path d="M-60 0L60 0L60 60L-60 60Z"/></clipPath><g clip-path="url(#${id})">${bo(a, R + 1.6, 3.4)}${bo(a, r0 - 1.4, 3)}${aro(a, '#ff6b3d')}</g>`, `scale(${m ? 1 : 1.24})`);
  };
  const png = async (inner, px, f) => sharp(Buffer.from((await import('./dibujo/core.mjs')).svg(inner, '-64 -64 128 128', px, px))).png({ compressionLevel: 9 }).toFile(raiz + f);
  const { mkdirSync, writeFileSync } = await import('node:fs'); mkdirSync(raiz + 'iconos', { recursive: true }); mkdirSync(raiz + 'og', { recursive: true });
  await png(marca(28), 192, 'iconos/192.png'); await png(marca(28), 512, 'iconos/512.png'); await png(marca(0, 1), 512, 'iconos/mask.png'); await png(marca(0), 180, 'iconos/apple.png');
  writeFileSync(raiz + 'favicon.svg', svg(marca(30), '-64 -64 128 128'));
  // 1200 x 630 para WhatsApp
  const og = async (inner, f) => { resetIds(); await pintar(inner, [0, 0, 1200, 630], 1).flatten().jpeg({ quality: 84, mozjpeg: true }).toFile(raiz + 'og/' + f + '.jpg'); };
  const L = () => { const l = logo({ size: 146 }); return { s: l.s, w: l.w }; };
  const cielo = noche => `<linearGradient id="og" x1="0" y1="0" x2="0" y2="1">${(noche ? [[0, '#150d33'], [.55, '#43246b'], [1, '#e07a8b']] : [[0, '#1f8fa8'], [.45, '#6cc9c6'], [.8, '#ffe6a8'], [1, '#ffcf96']]).map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>` + flat(rrect(0, 0, 1200, 630, 0), 'url(#og)');
  const loma = noche => vol(blob([[-60, 560, 0], [240, 506], [600, 488], [960, 502], [1260, 548, 0], [1260, 700, 0], [-60, 700, 0]]), noche ? '#2b6a66' : '#3f9c74', { s: 10, r: 9, lic: noche ? '#6fc0a0' : '#a6e07c', ro: .9 });
  const fila = [['pomelo', 118, 604, .72], ['aji', 266, 606, .72], ['boldo', 410, 608, .74], ['miga', 556, 612, .8], ['trigo', 706, 610, .76], ['nube', 858, 608, .76], ['cielo', 990, 604, .7], ['ola', 1118, 606, .7]];
  { const l = L(); let s = cielo() + luz(600, 200, 520, '#fff6cc', .95) + loma(); for (const [n, x, y, k] of fila) s += g(ground(96) + A.CAST[n]({  }), `translate(${x} ${y}) scale(${k})`); const c = ['boldo', 'miga', 'trigo', 'nube'].map(n => { const e = fila.find(q => q[0] === n); return [e[1] + PIN[n][0] * e[3], e[2] + PIN[n][1] * e[3]]; }); for (let i = 0; i < 3; i++) s += P.thread([c[i], [(c[i][0] + c[i + 1][0]) / 2, (c[i][1] + c[i + 1][1]) / 2 + 22], c[i + 1]], 3.4); s += g(l.s, `translate(${(1200 - l.w * 1.0) / 2} 186) scale(1)`); await og(s, 'cooperium'); }
  for (const n of NOMBRES) { const l = L(); let s = cielo(1) + luz(330, 330, 420, PERSONAJES[n].c, .55); for (let i = 0; i < 60; i++) s += flat(ell((i * 7919 % 1200), (i * 104729 % 430), 1 + (i % 3) * .7), '#fff4d6', .7); s += g(P.cafetera(), 'translate(1040 500) rotate(14) scale(.86)') + loma(1); const b = await caja(A.CAST[n]()); const k = Math.min(1.42, 520 / b[3]); s += g(ground(100) + A.CAST[n]({ mood: 'happy' }), `translate(280 604) scale(${k})`) + g(l.s, `translate(520 190) scale(.6)`) + label('¡Juguemos juntos!', 47, '#fff8ec', { x: 520, y: 296, edge: '#2b1836', ew: 14 }) + label('Toca para unirte', 34, '#ffd154', { x: 520, y: 352, edge: '#2b1836', ew: 11 }); await og(s, n); }
  di('compartir');
}
for (const p of ['img']) { const ver = (d, n = '') => readdirSync(d).forEach(f => { const s = statSync(d + '/' + f); if (s.isDirectory()) ver(d + '/' + f, n + f + '/'); else console.log(String(Math.round(s.size / 1024)).padStart(5) + ' KB  ' + n + f); }); if (partes.length || process.env.VER) ver(raiz + p); }
