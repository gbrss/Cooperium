// Dibuja «Cocina de locos»: el paisaje que pasa, la tortuga, los puestos, los platos y el equipo.
import LAM from '../laminas/cocina.json';
import { PUESTOS, CARRILES, ANCHO, ALTO, DE } from '../../../shared/cocina/mapa.js';
import { NIVELES } from '../../../shared/cocina/niveles.js';
import { HACER } from '../../../shared/cocina/simulacion.js';
import { crudo, recetaDe } from '../../../shared/cocina/recetas.js';
import { imagen, lim, mezcla, luz, llama, hilo, destello } from '../base.js';
import { Escena } from '../nave/Escena.js';
import { Titere, cargarTiteres } from '../titere.js';

/** Cielo (tres tonos), cerro lejano, cerro cercano, pasto, y si hay mar o es de noche. */
const DIAS = [
  { c: ['#4fb8c9', '#a9e4d0', '#fff0bf'], l: ['#b4e0b4', '#86c98f', '#5fb57c'] },
  { c: ['#57b7e6', '#b6e6f0', '#fff4cc'], l: ['#c4dd9c', '#9ccb78', '#74b765'] },
  { c: ['#4a9fd0', '#a4dfe0', '#ffe2a4'], l: ['#c9cf94', '#a3b86c', '#86a05a'] },
  { c: ['#4fa8e6', '#bfe8f6', '#fff1d0'], l: ['#4fb4d8', '#f0dba0', '#8ccf84'], mar: 1 },
  { c: ['#241a5c', '#7a459a', '#f0948a'], l: ['#4c5a94', '#3f6f86', '#37706e'], noche: 1 },
];
const TINTA = '#2b1836', isla = q => q.y === 775;
/** Dibujo de cada cosa que se lleva o se deja. */
export const dibujoDe = c => c === 'plato' || c === 'extintor' ? c : c.startsWith('plato:') ? 'd_' + c.slice(6).replace('+', '') : c.startsWith('sucio') ? 'sucio' + lim(+c.split(':')[1] || 1, 1, 3) : c.endsWith('+') ? 'p_' + c.slice(0, -1) : 'i_' + c;
/** Altura donde se apoya algo en cada puesto. */
const cubierta = q => isla(q) ? 780 : q.y + 14;

export class EscenaCocina extends Escena {
  constructor(cv) { super(cv); Object.assign(this.cam, { x: 600, y: 700 }); this.paso = 0; this.vel = 1; this.salta = new Map(); this.color = '#ffe2b4'; }
  async cargar({ nivel, gente, yo }) {
    this.nivel = nivel; this.N = NIVELES[nivel]; this.yo = yo; this.dia = DIAS[this.N.cielo] || DIAS[0];
    [this.fijo, this.frente, this.meson, this.cosas, this.afuera, this.gorros] = await Promise.all([...['cocina', 'cocina-frente', 'cocina-isla', 'cocina-cosas', 'cocina-afuera', 'gorros'].map(f => imagen(`/img/juego/${f}.webp`)), cargarTiteres(gente.map(g => g.char)), document.fonts.load('40px "Bagel Fat One"'), document.fonts.load('700 20px "Gabarito Variable"')]);
    this.tripula(gente); this.capas = 1; this.medir();
  }
  tripula(gente) { for (const g of gente) if (!this.tit.has(g.id)) { this.tit.set(g.id, new Titere(g, { escala: 1.05, gorro: { img: this.gorros, k: LAM.gorros.k, c: LAM.gorros.c[g.char] } })); cargarTiteres([g.char]); } }
  cambia(nivel) { this.nivel = nivel; this.N = NIVELES[nivel]; this.dia = DIAS[this.N.cielo] || DIAS[0]; this.salta.clear(); this.medir(); }
  medir() { super.medir(); const g = this.x.createLinearGradient(0, 0, 0, this.H), c = (this.dia || DIAS[0]).c; g.addColorStop(0, c[0]); g.addColorStop(.5, c[1]); g.addColorStop(1, c[2]); this.fondo = g; }

  /* ---------- lo que llega ---------- */
  recibir(f, ahora) {
    const d = ahora - f.t; this.desfase = this.desfase === undefined || Math.abs(d - this.desfase) > 1500 ? d : this.desfase + (d - this.desfase) * (d < this.desfase ? .35 : .025);
    this.buf.push(f); if (this.buf.length > 16) this.buf.shift();
    // espejo de la cocina con los mismos nombres que usa la simulación: así el botón sabe qué puede hacer
    const e = PUESTOS.map(() => ({ i: null, c: [], p: 0, l: 0, t: 0 })); for (const s of f.s) e[s[0]] = { i: s[1] || null, c: s[2] ? s[2].split(',') : [], p: s[3] / 100, l: s[4], t: s[5] / 100 };
    this.vista = {
      t: f.t, avance: f.a, servidos: f.n, meta: f.m, casco: f.c, combo: f.k[0], comboT: f.k[1] * 100, fase: f.f === 1 ? 'enlace' : f.f === 2 ? 'fin' : 'juego', inclina: f.i / 100, grado: f.g, hallado: f.h, enlaceP: f.e / 100, hay: f.y, e,
      activos: f.j.map(j => ({ id: j[0], x: j[1], y: j[2], dir: j[3], mov: j[4], carga: j[5] || null, hace: j[6] ? { q: HACER[j[6] - 1], id: j[7] } : null, vida: j[8], caido: j[9] * 100, bolsa: j[10] || null, inv: j[11], ayuda: j[12] / 100, on: true, char: this.tit.get(j[0])?.char })),
      pedidos: f.o.map(o => ({ id: o[0], r: o[1], t: o[2] * 100, T: o[3] * 100 })), suelo: f.u.map(o => ({ id: o[0], c: o[1], x: o[2], y: o[3] })), fuegos: f.w.map(w => ({ id: w[0], st: w[1], p: w[2] / 100 })), gaviotas: f.v.map(g => ({ id: g[0], st: g[1], e: g[2], t: g[3] * 10, b: g[4] })), rodantes: f.z,
      limpios: f.l[0], sucios: f.l[1], fregar: f.l[2], ext: f.l[3], luces: f.q.map(l => ({ id: l[0], x: l[1], y: l[2], q: l[3] })), tesoro: f.b ? { n: f.b[0], x: f.b[1], y: f.b[2], t: f.b[3] * 100 } : null, halla: f.x ? { x: f.x[0], y: f.x[1], t: f.x[2] * 100 } : null, prox: f.p ? { r: f.p[0], en: f.p[1] * 100 } : null,
    };
  }
  entre(ahora, retraso) {
    const B = this.buf, rt = ahora - this.desfase - retraso; let i = B.length - 1; while (i > 0 && B[i].t > rt) i--;
    const a = B[i], b = B[i + 1] || a, u = b === a ? 0 : lim((rt - a.t) / (b.t - a.t), 0, 1), pos = new Map();
    for (const j of b.j) { const o = a.j.find(q => q[0] === j[0]) || j, salta = Math.hypot(o[1] - j[1], o[2] - j[2]) > 240; pos.set(j[0], [salta ? j[1] : mezcla(o[1], j[1], u), salta ? j[2] : mezcla(o[2], j[2], u)]); }
    return { pos, rod: b.z.map(z => { const o = a.z.find(q => q[0] === z[0]) || z; return { id: z[0], c: z[1], x: mezcla(o[2], z[2], u), dir: z[3] }; }) };
  }

  /* ---------- reacciones ---------- */
  evento(v, ahora) {
    const P = this.P, T = id => this.tit.get(id), E = id => this.ult?.get(id), en = st => [PUESTOS[st].x, cubierta(PUESTOS[st]) - 34], alegra = (id, n = 520) => { const t = T(id); if (t) t.feliz = n; }, brinca = st => this.salta.set(st, ahora);
    switch (v.e) {
      case 'listo': { const [x, y] = en(v.st); if (v.tipo === 'fuego') for (let i = 0; i < 6; i++) P.humo(x, y); else P.estallido(x, y, v.tipo === 'lavar' ? '#8fe6ff' : '#c4f08c', 9, .8); alegra(v.id); this.ultimo = v.id; break; }
      case 'combo': { const e = E(v.id); if (e) P.texto(e.x, e.y - (T(v.id)?.alto || 120) - 46, `¡x${v.n}!`, v.n > 4 ? '#ff7a3c' : '#ffd154', 44 + Math.min(26, v.n * 3)); break; }
      case 'echa': { const [x, y] = en(v.st); brinca(v.st); P.chispas(x, y - 20, 6, '#fff3d6', .6); break; }
      case 'lista': { const [x, y] = en(v.st); brinca(v.st); P.anillo(x, y - 20, '#ffd154', 110); P.brillos(x, y - 30, 8, '#fff8d8', 60); break; }
      case 'sirve': { const [x, y] = en(v.st); P.brillos(x, y - 10, 7, '#fff3b0', 40); break; }
      case 'sale': { const [x, y] = en(4); P.estallido(x, y - 60, '#ffd154', 16, 1.2); P.corazones(x, y - 80, 4); if (v.propina) P.texto(x, y - 150, '+' + v.propina, '#ffd154', 40); alegra(v.id, 800); this.alegre = ahora; break; }
      case 'vence': this.triste = ahora; this.tiembla = Math.max(this.tiembla, .35); this.rojo = .7; break;
      case 'falla': { const [x, y] = en(v.st); P.anillo(x, y, '#ff7a3c', 140); for (let i = 0; i < 5; i++) P.humo(x, y - 20, 1.3); this.tiembla = Math.max(this.tiembla, .4); break; }
      case 'golpe': { const t = T(v.id), e = E(v.id); if (t) t.susto = 900; if (e) P.chispas(e.x, e.y - 60, 8, '#ffb062'); break; }
      case 'cae': { const e = E(v.id); if (e) P.polvo(e.x, e.y); break; }
      case 'sube': { const e = E(v.id); if (e) P.corazones(e.x, e.y - 60, 6); alegra(v.id, 700); break; }
      case 'toma': case 'deja': { const e = E(v.id); if (v.st !== undefined) brinca(v.st); if (e) P.polvo(e.x, e.y); break; }
      case 'remoja': { const [x, y] = en(v.st); P.chispas(x, y, 12, '#8fe6ff', .8); break; }
      case 'bota': { const [x, y] = en(v.st); P.polvo(x, y - 20); brinca(v.st); break; }
      case 'atrapa': { const [x, y] = en(v.st); P.estallido(x, y - 30, '#ffffff', 12); P.texto(x, y - 110, '¡Fuera!', '#fff8ec', 32); this.ultimo = v.id; break; }
      case 'roba': { const [x, y] = en(v.st); P.texto(x, y - 110, '¡Ñam!', '#ffd6d0', 32); break; }
      case 'revienta': P.estallido(v.x, CARRILES[v.c] - 30, '#ff9a3c', 18, 1.4); P.texto(v.x, CARRILES[v.c] - 110, '¡Paf!', '#ffd154', 38); this.tiembla = .3; break;
      case 'embiste': { const t = T(v.id); if (t) t.dash = 380; break; }
      case 'brillo': P.brillos(v.x, v.y - 40, 12, '#fff3b0', 50); break;
      case 'hallazgo': P.estallido(v.x, v.y - 40, '#45d6c4', 14, 1.1); P.texto(v.x, v.y - 120, '¡Propina!', '#c9fff4', 34); alegra(v.id, 600); break;
      case 'tesoro': P.estallido(v.x, v.y - 40, '#ffd154', 22, 1.3); P.brillos(v.x, v.y - 60, 14, '#fff8d8', 80); break;
      case 'unidos': P.anillo(600, 700, '#fff0bd', 700, 900); break;
      case 'reserva': P.anillo(600, 760, '#45d6c4', 800, 900); P.corazones(600, 700, 10); break;
      case 'fragmento': this.final = { q: 'fragmento', t: ahora }; P.estallido(600, 420, '#ff7a86', 34, 2.4); for (const t of this.tit.values()) t.feliz = 4000; break;
      case 'fin': this.final = { q: v.gano ? 'gana' : 'pierde', t: ahora, frag: this.final?.q === 'fragmento' }; if (v.gano) { P.confeti(600, 300, 120, 1000); for (const t of this.tit.values()) t.feliz = 5000; } else for (const t of this.tit.values()) t.susto = 5000; break;
    }
  }

  camara(ms, yo) {
    const { W, H, cam } = this, m = this.margen, alto = H - m.arriba - m.abajo, s = Math.min(1, ms / 1000 * (cam.listo ? 5 : 60)), v = this.vertical;
    const z = this.todo ? Math.min(W / 1110, alto / 1190) : v ? lim(alto / 1190, W / 1140, W / 1084) : lim(alto / 1130, .4, 1), mx = W / 2 / z, my = alto / 2 / z; let x = yo ? yo.x : 600, y = yo ? yo.y : 700;
    const [x0, x1, y0, y1] = v ? [46, 1154, 60, 1240] : [30, 1170, 76, 1216]; x = x1 - x0 < mx * 2 ? 600 : lim(x, x0 + mx, x1 - mx); y = y1 - y0 < my * 2 ? (y0 + y1) / 2 : lim(y, y0 + my, y1 - my);
    cam.z += (z - cam.z) * s; cam.x += (x - cam.x) * s; cam.y += (y - cam.y) * s; cam.listo = 1; this.cx = W / 2; this.cy = m.arriba + alto / 2;
  }
  sprite(n, x, y, k = 1, r = 0, f = 1, hoja = 'cosas') { const L = LAM[hoja], c = L.c[n]; if (!c) return; const X = this.x, q = L.k; X.save(); X.translate(x, y); if (r) X.rotate(r); X.scale(k * f, k); X.drawImage(this[hoja], c[0], c[1], c[2], c[3], c[4], c[5], c[2] / q, c[3] / q); X.restore(); }

  /* ---------- un cuadro ---------- */
  dibujar(ahora, ms, propio, { retraso = 120, meta = null } = {}) {
    const X = this.x, V = this.vista, { W, H, dpr, cam } = this; if (!V || !this.fijo) return;
    const I = this.entre(ahora, retraso), t = ahora, fin = this.final; this.ult = new Map();
    for (const p of V.activos) { const q = I.pos.get(p.id) || [p.x, p.y], yo = p.id === this.yo && propio; this.ult.set(p.id, yo ? { ...p, x: propio.x, y: propio.y, dir: propio.dir, mov: propio.mov, hace: propio.hace || p.hace } : { ...p, x: q[0], y: q[1] }); }
    const yo = this.ult.get(this.yo); this.camara(ms, yo);
    const quieta = V.fase === 'enlace' || fin ? .0 : 1; this.vel += ((quieta ? 1 + Math.abs(V.inclina) * 3.2 : fin?.q === 'gana' && !fin.frag ? 1.4 : 0) - this.vel) * Math.min(1, ms / 600); this.scroll += ms * .085 * this.vel; this.paso += ms * .0042 * this.vel; this.tiembla *= Math.pow(.0025, ms / 1000); this.rojo = Math.max(0, this.rojo - ms / 900); this.emite(ms, V);
    X.setTransform(dpr, 0, 0, dpr, 0, 0); X.globalAlpha = 1; X.fillStyle = this.fondo; X.fillRect(0, 0, W, H);
    const q = this.tiembla, sx = Math.sin(t * .09) * q * 14, sy = Math.cos(t * .11) * q * 11, mundo = () => X.setTransform(dpr * cam.z, 0, 0, dpr * cam.z, dpr * (this.cx - cam.x * cam.z + sx * cam.z), dpr * (this.cy - cam.y * cam.z + sy * cam.z));
    const ladeo = V.inclina * .062 + Math.sin(this.paso) * .0035, sube = Math.abs(Math.sin(this.paso)) * -5, casa = () => { mundo(); X.translate(600, 1300 + sube); X.rotate(ladeo); X.translate(-600, -1300); };
    X.imageSmoothingQuality = 'medium'; mundo(); this.paisaje(X, t); this.tortuga(X, t, casa);
    casa(); X.drawImage(this.fijo, -40, 0, ANCHO + 80, ALTO + 20); this.vecinos(X, V, t); X.drawImage(this.frente, -10, 50, 1220, 400);
    this.adentro(X, V, I, t, ms); this.hilos(X, V, t); this.P.mueve(ms); this.P.dibuja(X);
    if (V.tesoro) this.joya(X, V.tesoro, t); if (V.halla && this.tit.get(this.yo)?.char === 'ola') this.propina(X, V.halla, t);
    if (this.dia.noche && !fin) this.velas(X, t); if (!fin) this.avisos(X, V, t, meta, yo); this.nombres(X, V, t);
    X.setTransform(dpr, 0, 0, dpr, 0, 0); if (!fin) this.orillas(X, V, t);
    const peligro = !fin && V.casco < 32 ? .24 + .2 * Math.sin(t * .007) : 0, a = Math.max(peligro, this.rojo * .5); if (a > .01) { X.globalAlpha = a; X.drawImage(this.alarma, 0, 0, W, H); X.globalAlpha = 1; }
    if (fin?.frag || fin?.q === 'fragmento') { const u = lim((t - fin.t) / 500, 0, 1); X.globalAlpha = (1 - u) * .9; X.fillStyle = '#fff6d8'; X.fillRect(0, 0, W, H); X.globalAlpha = 1; }
  }
  /** Tres cerros que pasan a distinta velocidad, con casas, árboles y nubes. */
  paisaje(X, t) {
    const D = this.dia, z = this.cam.z, x0 = this.cam.x - this.W / 2 / z - 60, x1 = this.cam.x + this.W / 2 / z + 60, fondo = Math.max(ALTO + 900, this.cam.y + this.H / z), S = this.scroll;
    luz(X, 1010, 330, 520, D.noche ? '#ffd9c0' : '#fffbe0', D.noche ? .5 : .9); if (D.noche) { X.fillStyle = '#fff4d6'; for (let i = 0; i < 50; i++) { X.globalAlpha = .4 + .5 * Math.abs(Math.sin(t * .001 + i)); X.beginPath(); X.arc(x0 + (i * 397.7) % (x1 - x0), -260 + (i * 211.3) % 820, 2 + (i % 3), 0, 6.284); X.fill(); } X.globalAlpha = 1; }
    const fila = (paralaje, cada, y, lista, k) => { const o = S * paralaje, n0 = Math.floor((x0 + o - 200) / cada), n1 = Math.ceil((x1 + o + 200) / cada); for (let i = n0; i <= n1; i++) { const h = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1, n = lista[Math.floor(h * lista.length)]; if (n) { const x = i * cada + h * cada * .5 - o; this.sprite(n, x, typeof y === 'function' ? y(x + o) : y + h * 160, k * (.8 + h * .4), 0, 1, 'afuera'); } } };
    X.globalAlpha = D.noche ? .35 : .95; fila(.12, 620, 40, ['nube', 'nube', null], 1.5); fila(.18, 780, 300, ['nube', null], 1); X.globalAlpha = 1;
    const cerro = (paralaje, y, a, c, plano = 0) => { const o = S * paralaje, alto = x => plano ? y : y + Math.sin(x * .0021 + y) * a + Math.sin(x * .0053 + y * 2) * a * .34, g = X.createLinearGradient(0, y - a, 0, y + 620); g.addColorStop(0, c); g.addColorStop(1, D.noche ? '#1d2450' : '#ffffff00'); X.fillStyle = c; X.beginPath(); X.moveTo(x0, fondo); for (let x = x0; x <= x1 + 40; x += 44) X.lineTo(x, alto(x + o)); X.lineTo(x1 + 60, fondo); X.fill(); return alto; };
    const lejos = cerro(.25, 760, 90, D.l[0], D.mar);
    if (D.mar) { X.strokeStyle = '#ffffff'; X.lineCap = 'round'; X.lineWidth = 6; X.globalAlpha = .35; for (let i = 0; i < 26; i++) { const x = x0 + (((i * 263 - S * .3) % (x1 - x0)) + (x1 - x0)) % (x1 - x0), y = 790 + (i * 47) % 190; X.beginPath(); X.moveTo(x, y); X.lineTo(x + 50 + (i % 4) * 16, y); X.stroke(); } X.globalAlpha = 1; fila(.28, 760, () => 806 + Math.sin(t * .002) * 4, ['velero', null, 'velero'], 1.1); }
    else fila(.25, 330, x => lejos(x) + 8, ['casa0', 'arbol', null, 'casa1', 'pino', 'casa2', D.noche ? 'farol' : 'faro', null], .8);
    const medio = cerro(.5, 1010, 70, D.l[1]); fila(.5, 300, x => medio(x) + 10, D.mar ? ['velero', null, null, 'pino'].slice(1) : ['casa1', 'arbol', 'pino', null, 'casa0', D.noche ? 'farol' : 'arbol'], 1.35);
    const cerca = cerro(1, 1420, 34, D.l[2]); this.pasto = cerca; X.globalAlpha = .16; X.fillStyle = TINTA; X.beginPath(); X.ellipse(600, 1590, 720, 74, 0, 0, 6.284); X.fill(); X.globalAlpha = 1;
    fila(1, 470, x => cerca(x) + 26, ['arbol', null, 'pino', null, D.noche ? 'farol' : null], 1.7);
  }
  tortuga(X, t, casa) {
    const p = this.paso, pata = (x, f, lejos) => { const u = Math.sin(p + f), s = Math.max(0, Math.cos(p + f)); X.save(); X.translate(x + u * 46, 1586 - s * 34 * Math.min(1, this.vel)); X.rotate(-u * .1); if (lejos) X.filter = 'none'; this.sprite('pata', 0, 0, lejos ? .94 : 1.04, 0, 1, 'afuera'); X.restore(); };
    pata(330, 1.6, 1); pata(850, 4.7, 1); casa(); this.sprite('cola', -14, 1300, 1, Math.sin(t * .003) * .1, 1, 'afuera'); this.sprite('cabeza', 1196, 1262 + Math.sin(p * 2) * 5, 1.06, Math.sin(p) * .03 + this.vista.inclina * .1, 1, 'afuera');
    X.restore?.(); const { dpr, cam } = this; X.setTransform(dpr * cam.z, 0, 0, dpr * cam.z, dpr * (this.cx - cam.x * cam.z), dpr * (this.cy - cam.y * cam.z)); pata(160, 3.14, 0); pata(1030, 0, 0);
  }
  /** Quienes esperan su plato, asomados a la ventana. */
  vecinos(X, V, t) {
    const n = Math.min(2, V.pedidos.length), feliz = t - (this.alegre || -9e9) < 1200, triste = t - (this.triste || -9e9) < 1600, x = PUESTOS[4].x; X.save(); X.beginPath(); X.rect(x - 80, 242, 160, 186); X.clip();
    for (let i = 0; i < Math.max(n, feliz ? 1 : 0); i++) { const id = V.pedidos[i]?.id || 0, a = i ? -34 : 34, apura = V.pedidos[i]?.t < 16000; this.sprite('vecino' + (id * 7 + i) % 3, x + (n > 1 ? a : 0) + (apura ? Math.sin(t * .04) * 3 : 0), 440 - (feliz ? Math.abs(Math.sin(t * .012)) * 24 : Math.sin(t * .003 + i * 2) * 4) + (triste ? 26 : 0), 1.02); }
    X.restore();
  }
  emite(ms, V) {
    this.humoEn -= ms; if (this.humoEn > 0) return; this.humoEn = 70; const P = this.P;
    for (const q of [...DE.olla, ...DE.horno]) { const e = V.e[q.id]; if (e.c.length < 2 || V.fuegos.some(f => f.st === q.id)) continue; const y = q.y - 58; if (e.l && e.t > .55) P.humo(q.x, y, 1.2); else if (Math.random() < (e.l ? .7 : .3 + e.p * .3)) P.pon({ q: 'bola', x: q.x + (Math.random() - .5) * 50, y, vx: (Math.random() - .5) * 16, vy: -50 - Math.random() * 34, r: 5, r1: 20, v: 700 + Math.random() * 400, a: .5 }); }
    for (const f of V.fuegos) if (Math.random() < .5) P.humo(PUESTOS[f.st].x, cubierta(PUESTOS[f.st]) - 90);
    if (V.fase === 'enlace') for (let i = 0; i < 2; i++) P.pon({ q: 'bola', x: 600 + (Math.random() - .5) * 220, y: 560, vx: (Math.random() - .5) * 30, vy: -90, r: 10, r1: 44, v: 1100, a: .5 });
    for (const p of this.ult?.values() || []) { const T = this.tit.get(p.id), h = p.hace; if (!T) continue; if (!h) { if (T.dash > 0) P.polvo(p.x, p.y, p.dir); continue; }
      if (h.q === 'apagar') P.espuma(p.x + p.dir * 46, p.y - 62, p.dir); else if (h.q === 'levantar' && Math.random() < .3) P.corazones(p.x + p.dir * 40, p.y - 50, 1);
      else if (h.q === 'picar') { const q = PUESTOS[h.id], c = { tomate: '#f0503f', zapallo: '#f7953a', lechuga: '#8edb62', cebolla: '#e6b8ea' }[V.e[h.id]?.i]; if (c) P.chispas(q.x, 756, 2, c, .5); }
      else if (h.q === 'lavar') { const q = PUESTOS[h.id]; P.pon({ q: 'bola', x: q.x + (Math.random() - .5) * 60, y: q.y - 6, vy: -40 - Math.random() * 40, vx: (Math.random() - .5) * 40, r: 4, r1: 11, v: 700, a: .9 }); } }
  }

  /** Todo lo que se apoya en el piso o en un mesón, de atrás hacia adelante. */
  adentro(X, V, I, t, ms) {
    const L = [], pon = (y, f) => L.push([y, f]), brinco = st => { const u = (t - (this.salta.get(st) ?? -9e9)) / 260; return u < 1 ? 1 + Math.sin(u * Math.PI) * .16 : 1; }, arde = st => V.fuegos.find(f => f.st === st), enlace = V.fase === 'enlace' || this.final?.frag || this.final?.q === 'fragmento';
    for (const q of PUESTOS) {
      const e = V.e[q.id], f = arde(q.id), y = cubierta(q), base = isla(q) ? 840 : q.y < 520 ? 500 : q.y + 24;
      if (q.tipo === 'olla') pon(base, () => { const lleno = e.c.length, r = lleno > 1 ? recetaDe('olla', e.c) : null, n = f ? 'olla_negra' : !lleno ? 'olla_vacia' : lleno > 1 && (e.l || e.p > .45) ? 'olla_' + r : 'olla_' + e.c[0], tapa = lleno > 1 && !e.l ? Math.sin(t * .02) * 1.5 : 0; luz(X, q.x, y + 2, 74, '#ff8a3c', lleno > 1 ? .55 : .2); this.sprite(n, q.x, y + 6 + tapa, .92 * brinco(q.id), e.l && e.t > .55 ? Math.sin(t * .05) * .03 : 0); if (lleno === 1) this.sprite('p_' + e.c[0], q.x, y - 40, .5); });
      else if (q.tipo === 'horno') pon(base, () => { luz(X, q.x, 430, 90, '#ff8a3c', e.c.length ? .75 : .35); X.save(); X.beginPath(); X.ellipse(q.x, 430, 44, 40, 0, 0, 6.284); X.clip(); llama(X, q.x - 20, 456, 30, 30 + e.c.length * 10, t, 1); llama(X, q.x + 20, 456, 28, 26 + e.c.length * 10, t, 5); X.restore(); if (e.l) this.sprite('d_' + recetaDe('horno', e.c), q.x, y + 2, .92 * brinco(q.id)); else e.c.forEach((c, i) => this.sprite(c === 'masa' ? 'i_masa' : 'p_' + c, q.x + (e.c.length > 1 ? i * 40 - 20 : 0), y - 2, .56)); });
      else if (q.tipo === 'extintor') { if (V.ext) pon(base, () => this.sprite('extintor', q.x, y - 30, 1)); }
      else if (q.tipo === 'platos') pon(base, () => { for (let i = 0; i < Math.min(7, V.limpios); i++) this.sprite('plato', q.x + (i % 2 ? 2 : -2), y + 6 - i * 10, .92); });
      else if (q.tipo === 'retorno') { if (V.sucios) pon(base, () => this.sprite('sucio' + Math.min(3, V.sucios), q.x, y + 8, .95)); }
      else if (q.tipo === 'fregadero') { if (V.fregar) pon(base, () => { this.sprite('sucio' + Math.min(3, V.fregar), q.x, y + 8, .74, Math.sin(t * .004) * .04); X.fillStyle = '#ffffff'; X.globalAlpha = .85; for (let i = 0; i < 6; i++) { X.beginPath(); X.arc(q.x - 26 + i * 11, y + 12 + Math.sin(t * .004 + i) * 3, 7 + (i % 3) * 2, 0, 6.284); X.fill(); } X.globalAlpha = 1; }); }
      else if (e.i) pon(base, () => this.sprite(dibujoDe(e.i), q.x, y + 2, (e.i.endsWith('+') || crudo(e.i) ? .9 : .94) * brinco(q.id), 0));
      if (f) pon(base + 1, () => { const k = 1 - f.p * .75; luz(X, q.x, y - 40, 130, '#ff8a3c', .5); llama(X, q.x, y + 4, 74 * k, 112 * k, t, f.id); llama(X, q.x - 28, y + 6, 40 * k, 56 * k, t, f.id + 3); llama(X, q.x + 28, y + 6, 38 * k, 50 * k, t, f.id + 6); });
    }
    pon(838, () => X.drawImage(this.meson, 316, 710, 568, 156)); if (enlace) pon(841, () => this.granOlla(X, V, t));
    for (const o of V.suelo) pon(o.y, () => { X.globalAlpha = .25; X.fillStyle = TINTA; X.beginPath(); X.ellipse(o.x, o.y, 36, 9, 0, 0, 6.284); X.fill(); X.globalAlpha = 1; this.sprite(dibujoDe(o.c), o.x, o.y, .84); });
    for (const z of I.rod) pon(CARRILES[z.c] + 14, () => { const y = CARRILES[z.c] - 24 - Math.abs(Math.sin(t * .011 + z.id)) * 16; X.globalAlpha = .28; X.fillStyle = TINTA; X.beginPath(); X.ellipse(z.x, CARRILES[z.c] + 14, 46, 11, 0, 0, 6.284); X.fill(); X.globalAlpha = 1; this.sprite('rodante', z.x, y, .92, z.x / 46); });
    for (const g of V.gaviotas) { const q = PUESTOS[g.st], y = cubierta(q), base = (isla(q) ? 842 : q.y + 40) + (g.e !== 1 ? 400 : 0); pon(base, () => { const u = g.e === 0 ? 1 - lim(g.t / 1500, 0, 1) : g.e > 1 ? lim(g.t / 1300, 0, 1) : 0, lado = g.id % 2 ? 1 : -1, x = q.x + lado * u * 620 + (g.e === 1 ? 34 : 0), yy = y - 4 - u * 620 - (g.e !== 1 ? 30 : 0); this.sprite(g.e === 1 ? 'gaviota2' : g.e === 3 ? 'gaviota3' : 'gaviota' + (t % 300 < 150 ? 0 : 1), x, yy, 1.02, g.e === 1 ? Math.max(0, Math.sin(t * .014)) * .16 * -lado : 0, g.e > 1 ? lado : -lado); if (g.b && g.e === 2) this.sprite('p_tomate', x + lado * 40, yy - 30, .5); }); }
    for (const e of this.ult.values()) pon(e.y, () => this.persona(X, e, t, ms));
    for (const l of V.luces) pon(l.y - 40, () => { const a = l.q ? 1 : .55 + .2 * Math.sin(t * .006 + l.x); luz(X, l.x, l.y, 96, '#ffe9a8', a); X.strokeStyle = l.q ? '#ffffff' : '#ffd154'; X.lineWidth = 7; X.beginPath(); X.ellipse(l.x, l.y, 50 + Math.sin(t * .006) * 3, 17, 0, 0, 6.284); X.stroke(); });
    L.sort((a, b) => a[0] - b[0]); for (const l of L) l[1]();
  }
  persona(X, e, t, ms) {
    const T = this.tit.get(e.id); if (!T) return; T.mueve(e, ms, t);
    if (T.dash > 0) { T.dash -= ms; T.estela.push([e.x, e.y]); if (T.estela.length > 5) T.estela.shift(); for (const [i, p] of T.estela.entries()) { X.save(); X.globalAlpha = .08 + i * .05; T.dibuja(X, { ...e, x: p[0], y: p[1], inv: 0 }, t); X.restore(); X.globalAlpha = 1; } } else if (T.estela.length) T.estela.length = 0;
    T.dibuja(X, e, t); const h = e.hace;
    if (e.carga && !e.caido) this.sprite(dibujoDe(e.carga), e.x + T.flip * 30, e.y - 34 - T.bob * .5, e.carga === 'extintor' ? .92 : .86, h?.q === 'apagar' ? Math.sin(t * .05) * .06 : e.mov ? Math.sin(t * .016) * .06 : 0, T.flip < 0 ? -1 : 1);
    else if (h?.q === 'picar') this.sprite('cuchillo', e.x + T.flip * 40, e.y - 64 - Math.abs(Math.sin(t * .022)) * 26, 1, T.flip * .5); else if (h?.q === 'enlazar') this.sprite('t_cuchara', e.x + T.flip * 38, e.y - 80 + Math.sin(t * .01) * 8, 1.3, Math.sin(t * .01) * .3);
  }
  granOlla(X, V, t) { const u = this.final ? 1 : V.enlaceP, k = this.aparece = Math.min(1, (this.aparece || 0) + .03), y = 850 - (1 - k) * 700; this.sprite('granolla', 600, y, .92 + Math.sin(t * .01) * .006 * (1 + u * 2)); const yy = mezcla(y - 170, 420, u); if (u > .02) { luz(X, 600, yy, 150 + u * 200, '#ff9aa4', .5 + u * .5); X.save(); if (u < .4) { X.beginPath(); X.rect(200, -400, 800, y - 175 + 400); X.clip(); } this.sprite('fragmento', 600, yy, .7 + u * .9, Math.sin(t * .0016) * .25); X.restore(); } }
  hilos(X, V, t) {
    const L = [...this.ult.values()], c = ['#fff0bd', '#fffdf0'];
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j]; if (a.hace && b.hace && a.hace.id === b.hace.id && a.hace.q === b.hace.q && a.hace.q !== 'enlazar') hilo(X, [this.broche(a.id), this.broche(b.id)], c, t, .7); }
    for (const p of L) if (p.hace?.q === 'levantar') { const b = this.ult.get(p.hace.id); if (b) hilo(X, [this.broche(p.id), [b.x, b.y - 40]], c, t, .8); }
    const on = V.luces.filter(l => l.q).map(l => this.broche(l.q)).filter(Boolean); if (on.length) { const u = V.enlaceP, F = [600, mezcla(660, 420, u)]; for (const p of on) hilo(X, [p, F], ['#ffd0c0', '#fffdf0'], t, .5 + u * .6); }
  }
  /** Lo que solo Ola alcanza a ver. */
  propina(X, q, t) { const y = q.y - 26 + Math.sin(t * .005) * 6, a = q.t < 4000 ? .4 + .6 * Math.abs(Math.sin(t * .012)) : 1; luz(X, q.x, y, 72, '#8ffbe6', .8 * a); X.globalAlpha = a; X.fillStyle = '#c57f1d'; X.beginPath(); X.ellipse(q.x + 2, y + 3, 24 * Math.abs(Math.cos(t * .003)) + 3, 24, 0, 0, 6.284); X.fill(); X.fillStyle = '#ffd154'; X.beginPath(); X.ellipse(q.x, y, 24 * Math.abs(Math.cos(t * .003)) + 3, 24, 0, 0, 6.284); X.fill(); X.fillStyle = '#e9fffb'; for (let i = 0; i < 3; i++) { const b = t * .002 + i * 2.1; destello(X, q.x + Math.cos(b) * 40, y + Math.sin(b * 1.3) * 30, 9 + 4 * Math.sin(t * .01 + i)); } X.globalAlpha = 1; }
  joya(X, q, t) { const y = q.y - 36 + Math.sin(t * .004) * 7, a = q.t < 4000 ? .4 + .6 * Math.abs(Math.sin(t * .012)) : 1; luz(X, q.x, y, 88, '#fff3a8', .9 * a); X.globalAlpha = a; this.sprite('t_' + q.n, q.x, y, .86, Math.sin(t * .003) * .16); X.globalAlpha = 1; X.fillStyle = '#fffbe0'; for (let i = 0; i < 3; i++) { const b = t * .0016 + i * 2.1; destello(X, q.x + Math.cos(b) * 46, y + Math.sin(b * 1.3) * 34, 9 + 5 * Math.sin(t * .008 + i)); } }
  velas(X, t) { X.globalCompositeOperation = 'lighter'; for (const [x, y, r] of [[330, 420, 300], [552, 430, 260], [822, 340, 260]]) luz(X, x, y, r + Math.sin(t * .006 + x) * 8, '#ff9a4d', .22); X.globalCompositeOperation = 'source-over'; }

  /* ---------- avisos ---------- */
  pendientes(V) {
    const L = [], ocupa = id => V.activos.some(p => p.hace?.id === id), fuegos = new Set(V.fuegos.map(f => f.st)); if (V.fase !== 'juego') return L;
    for (const f of V.fuegos) { const q = PUESTOS[f.st]; L.push({ n: 'c_ext', x: q.x, y: cubierta(q) - 116, id: f.st, p: f.p, on: ocupa(f.id), o: { tipo: 'fuego' } }); }
    for (const q of [...DE.olla, ...DE.horno]) { const e = V.e[q.id]; if (fuegos.has(q.id) || !e.l) continue; L.push({ n: e.t > .55 ? 'c_ojo' : 'c_plato', x: q.x, y: cubierta(q) - (q.tipo === 'olla' ? 84 : 58), id: q.id, p: e.t > .55 ? (1 - e.t) / .45 : 0, rojo: 1, on: false, o: { tipo: 'lista' }, urge: e.t > .55 }); }
    for (const g of V.gaviotas) if (g.e === 1) { const q = PUESTOS[g.st]; L.push({ n: 'c_fuera', x: q.x, y: cubierta(q) - 92, id: g.st, p: 0, on: false, o: { tipo: 'gaviota' } }); }
    if (V.sucios && V.limpios < 2) L.push({ n: 'c_agua', x: PUESTOS[5].x, y: cubierta(PUESTOS[5]) - 50, id: 5, p: 0, on: V.activos.some(p => p.carga?.startsWith('sucio')), o: { tipo: 'sucios' } });
    if (V.fregar) { const e = V.e[11]; L.push({ n: 'c_agua', x: PUESTOS[11].x, y: cubierta(PUESTOS[11]) - 46, id: 11, p: e.p, on: ocupa(11) || V.limpios > 2, o: { tipo: 'fregar' } }); }
    for (const q of DE.tabla) { const e = V.e[q.id]; if (crudo(e.i)) L.push({ n: 'c_pica', x: q.x, y: 712, id: q.id, p: e.p, on: ocupa(q.id), suave: 1, o: { tipo: 'picar' } }); }
    for (const p of V.activos) if (p.caido) { const e = this.ult.get(p.id); L.push({ n: 'c_mano', x: e.x, y: e.y - 96, id: p.id, p: p.ayuda, on: V.activos.some(q => q.hace?.q === 'levantar' && q.hace.id === p.id), yo: p.id === this.yo, o: { tipo: 'caido' } }); }
    return L;
  }
  avisos(X, V, t, meta, yo) {
    const L = (this.lista = this.pendientes(V)), k = lim(.46 / this.cam.z, .82, 1.3);
    // cuánto falta para que esté listo
    for (const q of [...DE.olla, ...DE.horno]) { const e = V.e[q.id]; if (e.c.length > 1 && !e.l && !V.fuegos.some(f => f.st === q.id)) { const y = cubierta(q) - (q.tipo === 'olla' ? 106 : 92), r = 25 * k; X.fillStyle = '#fff8ec'; X.beginPath(); X.arc(q.x, y, r, 0, 6.284); X.fill(); this.anilloP(X, q.x, y, r, e.p, '#5fc25a'); this.sprite('d_' + recetaDe(q.tipo, e.c), q.x, y + 10 * k, .42 * k); } }
    for (const b of L) { if (b.yo) continue; const pul = b.on ? .8 : 1 + (b.urge ? .13 : .06) * Math.sin(t * (b.urge ? .018 : .008) + b.x); X.globalAlpha = b.on ? .75 : 1; this.sprite(b.n, b.x, b.y + (b.on ? 0 : Math.sin(t * .006 + b.x) * 5), k * pul * (b.suave ? .74 : .9)); X.globalAlpha = 1; if (b.p > .01) this.anilloP(X, b.x, b.y - 42 * k * (b.on ? .8 : .9), 50 * k * (b.suave ? .78 : .88), b.p, b.n === 'c_mano' || b.rojo ? '#ff5f6d' : '#ffb03a'); }
    if (V.prox && this.tit.get(this.yo)?.char === 'nube') { const y = 250; X.globalAlpha = .55 + .3 * Math.sin(t * .01); X.fillStyle = '#e6dcff'; X.beginPath(); X.arc(960, y, 48, 0, 6.284); X.fill(); X.strokeStyle = '#a68bea'; X.lineWidth = 6; X.setLineDash([14, 12]); X.stroke(); X.setLineDash([]); X.globalAlpha = .95; this.sprite('d_' + V.prox.r, 960, y + 22, .82); X.globalAlpha = 1; }
    if (meta && meta.hacer !== 'dejar' && !yo?.hace) { const q = PUESTOS[meta.id], enP = q && !['recoger', 'levantar', 'enlazar', 'espantar', 'apagar'].includes(meta.hacer), y = enP ? cubierta(q) + 6 : meta.y; X.strokeStyle = meta.hacer === 'nada' ? '#ff9a8a' : '#ffffff'; X.lineWidth = 7; X.globalAlpha = .6 + .35 * Math.sin(t * .01); X.beginPath(); X.ellipse(meta.x, y, 58, 24, 0, 0, 6.284); X.stroke(); X.globalAlpha = 1; }
    if (this.guia) { const g = this.guia, s = Math.sin(t * .008) * 12; X.fillStyle = '#ffd154'; X.strokeStyle = TINTA; X.lineWidth = 9; X.lineJoin = 'round'; X.save(); X.translate(g.x, g.y + s); X.scale(k * 1.2, k * 1.2); X.beginPath(); X.moveTo(0, 30); X.lineTo(-30, -6); X.lineTo(-13, -6); X.lineTo(-13, -42); X.lineTo(13, -42); X.lineTo(13, -6); X.lineTo(30, -6); X.closePath(); X.stroke(); X.fill(); X.restore(); }
  }
}
export const precargaCocina = chars => { for (const f of ['cocina', 'cocina-frente', 'cocina-isla', 'cocina-cosas', 'cocina-afuera', 'gorros']) imagen(`/img/juego/${f}.webp`).catch(() => {}); cargarTiteres(chars).catch(() => {}); };
