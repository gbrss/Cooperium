// Dibuja «Nave en emergencia»: el espacio, La Cafetera, la tripulación y todo lo que se rompe.
import LAM from '../laminas/nave.json';
import { ANCHO, ALTO, CUBIERTAS, PUESTOS, CAJAS, GRIETAS, ESCUDO, FUGAS } from '../../../shared/nave/mapa.js';
import { NIVELES } from '../../../shared/nave/niveles.js';
import { BROCHES } from '../../../shared/logros.js';
import { TIPOS, COSAS, HACER, DURA } from '../../../shared/nave/simulacion.js';
import { imagen, lienzo, lim, mezcla, azar, luz, sello, llama, hilo, destello, pastilla } from '../base.js';
import { Particulas } from '../particulas.js';
import { Titere, cargarTiteres } from '../titere.js';

const piso = d => CUBIERTAS[d].y, RAD = Math.PI / 180;
const CIELOS = [['#120a30', '#3d2368', '#8a4a94'], ['#0b1238', '#1f3078', '#3f6ab0'], ['#0a0a22', '#241a4c', '#4b2a74'], ['#1a0a30', '#54276a', '#b8548c'], ['#0d0620', '#36132f', '#8a4326']];
const PLANETAS = [[['p3', .78, -.05, .7, 1], ['p0', .1, .5, 1.25, .62]], [['p1', .86, -.1, .62, .95], ['p0', .12, .55, 1.3, .5]], [['p2', .14, -.05, .75, .9], ['p1', .9, .6, 1.3, .5]], [['p0', .84, -.05, .7, .9], ['p3', .1, .5, 1.25, .7]], [['p2', .1, -.1, .5, .6]]];
export const enElipse = (f, r = 1) => [ESCUDO.x + ESCUDO.a * Math.sin(f * RAD) * r, ESCUDO.y - ESCUDO.b * Math.cos(f * RAD) * r];
const giro = (a, b, u) => { const d = ((b - a + 540) % 360) - 180; return a + d * u; };

export class Escena {
  constructor(cv) {
    this.cv = cv; this.x = cv.getContext('2d', { alpha: false }); this.P = new Particulas(); this.cam = { x: 700, y: 880, z: .4, listo: 0 }; this.buf = []; this.tit = new Map(); this.parches = new Set();
    this.tiembla = 0; this.rojo = 0; this.vista = null; this.margen = { arriba: 64, abajo: 0, lados: 0 }; this.osc = lienzo(8, 8); this.sombra = 0; this.vel = 1; this.scroll = 0; this.pres = 60; this.humoEn = 0; this.final = null; this.apunta = null; this.guia = null; this.gestos = new Map(); this.suelta = { t: 0 };
  }
  async cargar({ nivel, gente, yo }) {
    this.nivel = nivel; this.N = NIVELES[nivel]; this.yo = yo; this.cielo = this.N.cielo;
    [this.nave, this.cosas, this.esp] = await Promise.all([imagen('/img/juego/nave.webp'), imagen('/img/juego/cosas.webp'), imagen('/img/juego/espacio.webp'), cargarTiteres(gente.map(g => g.char)), document.fonts.load('40px "Bagel Fat One"'), document.fonts.load('700 20px "Gabarito Variable"')]);
    this.tripula(gente); this.estrellas(); this.medir();
  }
  tripula(gente) { for (const g of gente) if (!this.tit.has(g.id)) { this.tit.set(g.id, new Titere(g)); cargarTiteres([g.char]); } }
  /** Cambia de misión sin volver a cargar las imágenes. */
  cambia(nivel) { this.nivel = nivel; this.N = NIVELES[nivel]; this.cielo = this.N.cielo; this.parches.clear(); this.sombra = 0; this.medir(); }
  estrellas() {
    const R = azar(91); this.capas = [[70, .8, 1.4], [44, 1.2, 2.2], [20, 1.8, 3.4]].map(([n, a, b]) => { const c = lienzo(640, 640), x = c.getContext('2d'); for (let i = 0; i < n; i++) { x.globalAlpha = .3 + R() * .7; x.fillStyle = R() < .2 ? '#ffd9a0' : R() < .2 ? '#b9c2ff' : '#fff8e0'; x.beginPath(); x.arc(R() * 640, R() * 640, a + R() * (b - a), 0, 6.284); x.fill(); } return c; });
  }
  medir() {
    const r = this.cv.getBoundingClientRect(); this.W = r.width; this.H = r.height; this.dpr = Math.min(window.devicePixelRatio || 1, this.W * this.H > 900000 ? 1.5 : 2);
    this.cv.width = Math.round(this.W * this.dpr); this.cv.height = Math.round(this.H * this.dpr); this.vertical = this.H > this.W;
    const g = this.x.createLinearGradient(0, 0, 0, this.H), c = CIELOS[this.cielo ?? 0]; g.addColorStop(0, c[0]); g.addColorStop(.55, c[1]); g.addColorStop(1, c[2]); this.fondo = g;
    const v = lienzo(160, 160), x = v.getContext('2d'), q = x.createRadialGradient(80, 80, 40, 80, 80, 112); q.addColorStop(0, 'rgba(255,40,60,0)'); q.addColorStop(1, 'rgba(255,40,60,.85)'); x.fillStyle = q; x.fillRect(0, 0, 160, 160); this.alarma = v;
    this.osc.width = Math.ceil(this.W / 3); this.osc.height = Math.ceil(this.H / 3);
  }

  /* ---------- lo que llega ---------- */
  recibir(f, ahora) {
    const d = ahora - f.t; this.desfase = this.desfase === undefined || Math.abs(d - this.desfase) > 1500 ? d : this.desfase + (d - this.desfase) * (d < this.desfase ? .35 : .025);
    this.buf.push(f); if (this.buf.length > 16) this.buf.shift();
    // espejo de la nave con los mismos nombres que usa la simulación: así el botón sabe qué puede hacer
    const antes = new Map((this.vista?.fallas || []).map(q => [q.id, q]));
    this.vista = {
      t: f.t, avance: f.a, casco: f.c, presion: f.p, combo: f.k[0], comboT: f.k[1] * 100, fase: f.f === 1 ? 'enlace' : f.f === 2 ? 'fin' : 'juego', vel: f.v / 100, inclina: f.i / 100, grado: f.g, hallado: f.h, enlaceP: f.e / 100,
      activos: f.j.map(j => ({ id: j[0], x: j[1], y: j[2], d: j[3], esc: j[4], dir: j[5], mov: j[6], carga: j[7] ? COSAS[j[7] - 1] : null, hace: j[8] ? { q: HACER[j[8] - 1], id: j[9] } : null, vida: j[10], caido: j[11] * 100, puesto: j[12] ? 'escudo' : null, bolsa: j[13] ? COSAS[j[13] - 1] : null, inv: j[14], ayuda: j[15] / 100, on: true, char: this.tit.get(j[0])?.char })),
      fallas: f.l.map(l => ({ id: l[0], tipo: TIPOS[l[1]], d: l[2], x: l[3], p: l[4] / 100, ...(l[1] === 3 ? { a: l[5], b: l[6], qa: l[7], qb: l[8] } : { h: l[5], f: l[6] }), nace: antes.get(l[0])?.nace ?? ahora })),
      cosas: f.o.map(o => ({ id: o[0], tipo: COSAS[o[1]], d: o[2], x: o[3], puesto: o[4] })), rocas: f.r, pelusas: f.q.map(q => ({ id: q[0], d: q[1], x: q[2], dir: q[3], e: q[4] })),
      escudo: { f: f.s[0], on: f.s[1] / 100, op: f.s[2] }, tesoro: f.b ? { n: f.b[0], d: f.b[1], x: f.b[2], t: f.b[3] * 100 } : null, halla: f.w ? { d: f.w[0], x: f.w[1], t: f.w[2] * 100 } : null, prox: f.n ? { tipo: TIPOS[f.n[0]], d: f.n[1], x: f.n[2], en: f.n[3] * 100, b: f.n[4] } : null, luces: f.z.map(z => ({ id: z[0], d: z[1], x: z[2], q: z[3] })),
    };
    for (const q of this.vista.fallas) if (q.tipo === 'grieta') this.parches.delete(q.d + ':' + q.f);
  }
  /** Mundo suavizado entre dos fotos. */
  entre(ahora, retraso) {
    const B = this.buf, rt = ahora - this.desfase - retraso; let i = B.length - 1; while (i > 0 && B[i].t > rt) i--;
    const a = B[i], b = B[i + 1] || a, u = b === a ? 0 : lim((rt - a.t) / (b.t - a.t), 0, 1), extra = b === a ? lim(rt - a.t, 0, 160) / 1000 : 0, pos = new Map();
    for (const j of b.j) { const o = a.j.find(q => q[0] === j[0]) || j, salta = Math.abs(o[1] - j[1]) > 220 || Math.abs(o[2] - j[2]) > 220; pos.set(j[0], [salta ? j[1] : mezcla(o[1], j[1], u), salta ? j[2] : mezcla(o[2], j[2], u)]); }
    return { pos, rocas: b.r.map(r => { const o = a.r.find(q => q[0] === r[0]) || r; return { id: r[0], f: r[1], r: (mezcla(o[2], r[2], u) - r[3] * extra) / 1000, v: r[3], forma: r[4], e: r[5] }; }), pel: b.q.map(q => { const o = a.q.find(p => p[0] === q[0] && p[1] === q[1]) || q; return { id: q[0], d: q[1], x: mezcla(o[2], q[2], u), dir: q[3], e: q[4] }; }), esc: giro(a.s[0], b.s[0], u) };
  }

  /* ---------- reacciones ---------- */
  evento(v, ahora) {
    const P = this.P, T = id => this.tit.get(id), E = id => this.ult?.get(id), alto = (id, q = 40) => { const e = E(id); return e ? [e.x, e.y - (T(id)?.alto || 120) - q] : [700, 700]; };
    const sitio = q => q.tipo === 'grieta' ? [q.x + Math.sign(q.x - 700) * 30, piso(q.d) - 112] : [q.x, piso(q.d) - (q.tipo === 'fuego' ? 30 : 116)];
    switch (v.e) {
      case 'listo': {
        if (v.tipo === 'cable') for (const k of [v.a, v.b]) { const c = CAJAS[k]; P.estallido(c.x, piso(c.d) - c.h, '#ffd154', 10); } else { const [x, y] = sitio(v); if (v.tipo === 'fuego') for (let i = 0; i < 6; i++) P.humo(x, y); else P.estallido(x, y, v.tipo === 'grieta' ? '#ffb58f' : '#45d6c4', 10); if (v.tipo === 'grieta') this.parches.add(v.d + ':' + (v.x < 700 ? -1 : 1)); }
        const t = T(v.id); if (t) t.feliz = 520; break; }
      case 'combo': { const e = this.ultimoArreglo; P.texto(...(e ? alto(e, 46) : [700, 620]), `¡x${v.n}!`, v.n > 4 ? '#ff9a4d' : '#ffd154', 44 + Math.min(26, v.n * 3)); break; }
      case 'impacto': { const g = GRIETAS.find(g => g.d === v.d && g.f === v.lado); this.tiembla = 1; this.rojo = 1; P.chispas(g.x + v.lado * 60, piso(v.d) - 110, 22, '#c9b6f0', 1.5); P.anillo(g.x + v.lado * 60, piso(v.d) - 110, '#ff5f6d', 210, 500); for (const t of this.tit.values()) t.susto = 900; break; }
      case 'rebote': { const [x, y] = enElipse(v.f, 1); P.estallido(x, y, '#8ffbe6', 14, 1.6); P.anillo(x, y, '#c9fff4', 240, 480); this.tiembla = Math.max(this.tiembla, .3); this.ultimoArreglo = v.id; break; }
      case 'golpe': { const t = T(v.id), e = E(v.id); if (t) t.susto = 900; if (e) P.chispas(e.x, e.y - 60, 8, '#ff8a7a'); break; }
      case 'cae': { const e = E(v.id); if (e) P.polvo(e.x, e.y); break; }
      case 'sube': { const e = E(v.id), t = T(v.id); if (e) P.corazones(e.x, e.y - 60, 6); if (t) t.feliz = 700; break; }
      case 'cafe': P.estallido(700, 1360, '#ffb03a', 14); for (let i = 0; i < 8; i++) P.humo(700 + (Math.random() - .5) * 90, 1290, 1.3); this.fogon = 1; if (T(v.id)) T(v.id).feliz = 420; this.ultimoArreglo = v.id; break;
      case 'toma': case 'deja': { const e = E(v.id); if (e) P.polvo(e.x, e.y); break; }
      case 'atrapa': P.estallido(v.x, piso(v.d) - 40, '#ff9fd0', 14); P.texto(v.x, piso(v.d) - 96, '¡Fuera!', '#ffd6ec', 30); this.ultimoArreglo = v.id; break;
      case 'polizon': P.humo(v.x, piso(v.d) - 20); P.anillo(v.x, piso(v.d) - 28, '#ff9fd0', 70); break;
      case 'embiste': { const t = T(v.id); if (t) t.dash = 380; break; }
      case 'brillo': P.brillos(v.x, piso(v.d) - 40, 12, '#fff3b0', 50); break;
      case 'hallazgo': P.estallido(v.x, piso(v.d) - 50, '#45d6c4', 14, 1.1); P.texto(v.x, piso(v.d) - 120, '¡Repuesto!', '#8ffbe6', 34); { const t = T(v.id); if (t) t.feliz = 600; } break;
      case 'tesoro': P.estallido(v.x, piso(v.d) - 50, '#ffd154', 22, 1.3); P.brillos(v.x, piso(v.d) - 60, 14, '#fff8d8', 80); break;
      case 'une': for (const k of [v.a, v.b]) { const c = CAJAS[k]; P.anillo(c.x, piso(c.d) - c.h, '#fff0bd', 120); } break;
      case 'unidos': P.anillo(700, 860, '#fff0bd', 800, 900); break;
      case 'reserva': P.anillo(700, 860, '#45d6c4', 900, 900); P.brillos(700, 860, 40, '#c9fff4', 460); break;
      case 'fragmento': this.final = { q: 'fragmento', t: ahora }; P.estallido(700, 300, '#ffb03a', 34, 2.4); for (const t of this.tit.values()) t.feliz = 4000; break;
      case 'fin': this.final = { q: v.gano ? 'gana' : 'pierde', t: ahora, frag: this.final?.q === 'fragmento' }; if (v.gano) { P.confeti(700, 400, 120, 1100); for (const t of this.tit.values()) t.feliz = 5000; } else for (const t of this.tit.values()) t.susto = 5000; break;
    }
    if (v.e === 'listo') this.ultimoArreglo = v.id;
  }
  gesto(id, texto, ahora) { this.gestos.set(id, { texto, t: ahora }); }

  /* ---------- cámara ---------- */
  camara(ms, yo, operando) {
    const { W, H, cam } = this, m = this.margen, alto = H - m.arriba - m.abajo, s = Math.min(1, ms / 1000 * (cam.listo ? 5.5 : 60));
    let z, x, y; const zv = this.todo ? Math.min(W / 1010, alto / 1440) : this.vertical ? Math.max(W / 905, Math.min(alto / 1330, W / 760)) : Math.max(.46, Math.min(alto / 1350, W / 1180, .95));
    if (operando) { z = Math.min(W / 1900, alto / 2230); x = ESCUDO.x; y = ESCUDO.y; } else {
      z = zv; const mx = W / 2 / z, my = alto / 2 / z; x = yo ? yo.x : 700; y = yo ? yo.y - 90 : 860;
      const [x0, x1, y0, y1] = [176, 1224, 118, 1530]; x = x1 - x0 < mx * 2 ? 700 : lim(x, x0 + mx, x1 - mx); y = y1 - y0 < my * 2 ? (y0 + y1) / 2 : lim(y, y0 + my, y1 - my);
    }
    cam.z += (z - cam.z) * s * .8; cam.x += (x - cam.x) * s; cam.y += (y - cam.y) * s; cam.listo = 1;
    this.cx = W / 2; this.cy = m.arriba + alto / 2;
  }
  aPantalla(x, y) { return [(x - this.cam.x) * this.cam.z + this.cx, (y - this.cam.y) * this.cam.z + this.cy]; }
  aMundo(px, py) { return [(px - this.cx) / this.cam.z + this.cam.x, (py - this.cy) / this.cam.z + this.cam.y]; }

  sprite(n, x, y, k = 1, r = 0, f = 1, hoja = 'cosas') { const L = LAM[hoja], c = L.c[n]; if (!c) return; const X = this.x, q = L.k, img = hoja === 'cosas' ? this.cosas : this.esp; if (!r && f === 1) { X.drawImage(img, c[0], c[1], c[2], c[3], x + c[4] * k, y + c[5] * k, c[2] / q * k, c[3] / q * k); return; } X.save(); X.translate(x, y); if (r) X.rotate(r); X.scale(k * f, k); X.drawImage(img, c[0], c[1], c[2], c[3], c[4], c[5], c[2] / q, c[3] / q); X.restore(); }

  /* ---------- un cuadro ---------- */
  /** propio: estado de mi personaje, que muevo yo sin esperar al servidor. */
  dibujar(ahora, ms, propio, { retraso = 120, meta = null, angulo = null } = {}) {
    const X = this.x, V = this.vista, { W, H, dpr } = this; if (!V || !this.nave) return;
    const I = this.entre(ahora, retraso), t = ahora, fin = this.final, op = V.escudo.op === this.yo && !fin; this.ult = new Map();
    for (const p of V.activos) { const q = I.pos.get(p.id) || [p.x, p.y], yo = p.id === this.yo && propio; this.ult.set(p.id, yo ? { ...p, x: propio.x, y: propio.y, d: propio.d, esc: propio.esc, dir: propio.dir, mov: propio.mov, hace: propio.hace || p.hace } : { ...p, x: q[0], y: q[1] }); }
    const yo = this.ult.get(this.yo); this.camara(ms, yo, op);
    const desplome = fin?.q === 'pierde' ? lim((t - fin.t) / 2600, 0, 1) : 0, euforia = fin?.q === 'gana' ? lim((t - fin.t) / 1200, 0, 1) : 0;
    this.vel += ((fin ? (euforia ? 4.2 : .15) : V.vel * (1 + V.combo * .05)) - this.vel) * Math.min(1, ms / 500); this.scroll += ms * .055 * this.vel; this.pres += (V.presion - this.pres) * Math.min(1, ms / 240); this.tiembla *= Math.pow(.0025, ms / 1000); this.rojo = Math.max(0, this.rojo - ms / 900); this.fogon = Math.max(0, (this.fogon || 0) - ms / 900);
    this.cuida(ms, V, t);

    X.setTransform(dpr, 0, 0, dpr, 0, 0); X.globalAlpha = 1; X.fillStyle = this.fondo; X.fillRect(0, 0, W, H); this.espacio(X, V, t, ms);
    const { cam } = this, q = this.tiembla, sx = Math.sin(t * .09) * q * 16, sy = Math.cos(t * .11) * q * 13, ladeo = V.inclina * .06 + Math.sin(t * .0007) * .006 + desplome * .16, baja = desplome * desplome * 900 - euforia * euforia * 40;
    const mundo = () => { X.setTransform(dpr * cam.z, 0, 0, dpr * cam.z, dpr * (this.cx - cam.x * cam.z + sx * cam.z), dpr * (this.cy - cam.y * cam.z + sy * cam.z)); };
    const nave = () => { mundo(); X.translate(700, 900 + baja); X.rotate(ladeo); X.translate(-700, -900); };
    nave(); this.toberas(X, V, t, desplome); X.imageSmoothingQuality = 'medium'; X.drawImage(this.nave, 0, 0, ANCHO, ALTO);
    this.interior(X, V, I, t, ms); this.gente(X, V, t, ms); this.hilos(X, V, t); this.P.mueve(ms); this.P.dibuja(X);
    if (V.tesoro) this.tesoro(X, V.tesoro, t); if (V.halla && this.tit.get(this.yo)?.char === 'ola') this.repuesto(X, V.halla, t);
    const luzMala = V.fallas.some(f => f.tipo === 'cable') && !fin ? 1 : 0; this.sombra += (luzMala - this.sombra) * Math.min(1, ms / 260); if (this.sombra > .02) this.oscurece(X, V, I, t, nave);
    mundo(); this.escudo(X, V, I, t, op, angulo); nave(); if (!fin) this.avisos(X, V, t, meta, op, yo); this.nombres(X, V, t);
    X.setTransform(dpr, 0, 0, dpr, 0, 0); if (!fin && !op) this.orillas(X, V, t);
    const peligro = !fin && V.casco < 32 ? .28 + .22 * Math.sin(t * .007) : 0, a = Math.max(peligro, this.rojo * .55); if (a > .01) { X.globalAlpha = a; X.drawImage(this.alarma, 0, 0, W, H); X.globalAlpha = 1; }
    if (fin?.frag || fin?.q === 'fragmento') { const u = lim((t - fin.t) / 500, 0, 1); X.globalAlpha = (1 - u) * .9; X.fillStyle = '#fff6d8'; X.fillRect(0, 0, W, H); X.globalAlpha = 1; }
  }

  espacio(X, V, t) {
    const { W, H } = this, a = this.N.libre ? (V.avance / 1200) % 1 : V.avance / 1000, k = Math.min(W, H);
    this.capas.forEach((c, i) => { const v = this.scroll * (.35 + i * .5), y0 = (v % 640), x0 = -((this.cam.x - 700) * (.03 + i * .035)) % 640; for (let y = y0 - 640; y < H; y += 640) for (let x = x0 - 640; x < W; x += 640) X.drawImage(c, x, y); });
    if (this.vel > 1.9) { X.strokeStyle = '#fff8e0'; X.lineWidth = 2; X.globalAlpha = lim((this.vel - 1.9) * .3, 0, .6); X.beginPath(); for (let i = 0; i < 34; i++) { const x = (i * 97.3) % W, y = (this.scroll * 7 + i * 211) % (H + 200) - 100; X.moveTo(x, y); X.lineTo(x, y - 26 * this.vel); } X.stroke(); X.globalAlpha = 1; }
    const L = LAM.espacio, pinta = (n, x, y, r, g = 0) => { const c = L.c[n]; X.save(); X.translate(x, y); if (g) X.rotate(g); const q = r / 150; X.drawImage(this.esp, c[0], c[1], c[2], c[3], c[4] * q, c[5] * q, c[2] / L.k * q, c[3] / L.k * q); X.restore(); };
    for (const [n, px, de, ha, r] of PLANETAS[this.cielo] || []) { const u = (a - de) / (ha - de); if (u < -.2 || u > 1.3) continue; pinta(n, W * px, mezcla(-k * .3, H + k * .3, u), k * .2 * r); }
    if (this.N.remolino) { const r = k * (.12 + .5 * a * a + (V.fase === 'enlace' ? .06 : 0)); X.globalAlpha = lim(.35 + a, 0, 1); pinta('remolino', W * .5, H * (.16 + .04 * a), r * .72, -t * .00035); X.globalAlpha = 1; }
  }
  toberas(X, V, t, d) { const f = (this.final?.q === 'gana' ? 2.2 : .55 + V.presion / 100 * .75 + Math.min(6, V.combo) * .08) * (1 - d); if (f < .06) return; for (const [i, x] of [430, 700, 970].entries()) { luz(X, x, 1650, 190 * f, '#ff9a4d', .5); llama(X, x, 1590, 104, -(215 * f + Math.sin(t * .02 + i) * 14), t, i * 2); } }

  /** Emisiones continuas: vapor de las fugas, humo del fuego, aire que se escapa. */
  cuida(ms, V, t) {
    this.humoEn -= ms; if (this.humoEn > 0 || this.final?.q === 'pierde') return; this.humoEn = 58;
    for (const f of V.fallas) {
      if (f.tipo === 'fuga') { const l = FUGAS.find(q => q.d === f.d && q.x === f.x) || f, lado = (f.x * 7 + f.d) % 2 ? 1 : -1; this.P.vapor(f.x + lado * 14, piso(f.d) - (l.h || 116), lado * 1.05, -.18); if (Math.random() < .5) this.P.vapor(f.x - lado * 10, piso(f.d) - (l.h || 116), -lado * .5, .3, .7); }
      if (f.tipo === 'fuego' && Math.random() < .5) this.P.humo(f.x, piso(f.d) - 74);
      if (f.tipo === 'cable') for (const k of [f.a, f.b]) if (Math.random() < .16) this.P.chispas(CAJAS[k].x, piso(CAJAS[k].d) - CAJAS[k].h, 4);
      if (f.tipo === 'grieta' && Math.random() < .6) { const x = f.x + f.f * 30, y = piso(f.d) - 112, a = Math.random() * 1.6 - .8, d = 90 + Math.random() * 60; this.P.pon({ q: 'raya', x: x - f.f * d * Math.cos(a), y: y + d * Math.sin(a), vx: f.f * d * 3.2 * Math.cos(a), vy: -d * 3.2 * Math.sin(a), r: 2.4, v: 260, c: '#d8ecff', a: .7 }); }
    }
    for (const p of this.ult.values()) {
      const T = this.tit.get(p.id); if (!T) continue; const h = p.hace; if (!h) { if (T.dash > 0) this.P.polvo(p.x, p.y, p.dir); continue; }
      if (h.q === 'apagar') this.P.espuma(p.x + p.dir * 46, p.y - 56, p.dir);
      else if (h.q === 'reparar' && Math.random() < .55) { const f = V.fallas.find(f => f.id === h.id); if (f) this.P.chispas(f.x, p.y - 112, 3); }
      else if (h.q === 'parchar' && Math.random() < .3) { const f = V.fallas.find(f => f.id === h.id); if (f) this.P.brillos(f.x + f.f * 24, p.y - 112, 1, '#ffd9c0', 30); }
      else if (h.q === 'levantar' && Math.random() < .3) this.P.corazones(p.x + p.dir * 40, p.y - 50, 1);
    }
  }

  interior(X, V, I, t, ms) {
    // horno y reloj de presión
    X.save(); X.beginPath(); X.ellipse(700, 1372, 47, 43, 0, 0, 6.284); X.clip(); const pr = this.pres / 100, g = this.fogon || 0; luz(X, 700, 1400, 96, '#ff8a3c', .35 + pr * .65); for (const [dx, k, s] of [[-24, .8, 1], [22, .85, 4], [0, 1.1, 7]]) llama(X, 700 + dx, 1417, 40 * (.55 + pr * .6), (32 + pr * 50 + g * 34) * k, t, s); X.restore(); if (pr > .3) luz(X, 700, 1380, 210 + g * 120, '#ff9a4d', .1 + pr * .14 + g * .3);
    const a = (-120 + this.pres * 2.4 + (this.pres < 30 ? Math.sin(t * .03) * 4 : 0)) * RAD; X.strokeStyle = '#2b1836'; X.lineWidth = 4.5; X.lineCap = 'round'; X.beginPath(); X.moveTo(700, 1268); X.lineTo(700 + Math.sin(a) * 17, 1268 - Math.cos(a) * 17); X.stroke(); X.fillStyle = '#2b1836'; X.beginPath(); X.arc(700, 1268, 4.5, 0, 6.284); X.fill();
    CAJAS.forEach((c, i) => this.sprite(V.fallas.some(f => f.tipo === 'cable' && (f.a === i || f.b === i)) ? 'cajaRota' : 'caja', c.x, piso(c.d) - c.h));
    for (const k of this.parches) { const [d, f] = k.split(':').map(Number), q = GRIETAS.find(q => q.d === d && q.f === f); this.sprite('remiendo', q.x + f * 28, piso(d) - 112, .82, f * .1); }
    for (const c of V.cosas) this.sprite(c.tipo, c.x, piso(c.d) - (c.puesto ? 10 : c.tipo === 'parche' ? 14 : 0), c.tipo === 'extintor' ? 1.12 : .95);
    for (const f of V.fallas) {
      const y = piso(f.d), n = lim((t - f.nace) / 260, 0, 1);
      if (f.tipo === 'grieta') this.sprite('grieta', f.x + f.f * 30, y - 112, (.4 + .6 * n) * (1 + Math.sin(t * .01) * .03));
      if (f.tipo === 'fuego') { luz(X, f.x, y - 36, 120, '#ff8a3c', .42); const k = n * (1 - f.p * .75); llama(X, f.x, y + 2, 66 * k + 8, 98 * k + 8, t, f.id); llama(X, f.x - 22, y + 3, 34 * k, 48 * k, t, f.id + 3); llama(X, f.x + 23, y + 3, 32 * k, 44 * k, t, f.id + 6); }
      if (f.tipo === 'fuga') { const h = FUGAS.find(q => q.d === f.d && q.x === f.x)?.h || 116; X.strokeStyle = '#ff5f6d'; X.lineWidth = 5; X.globalAlpha = .55 + .4 * Math.sin(t * .012); X.beginPath(); X.ellipse(f.x, y - h, 19, 12, 0, 0, 6.284); X.stroke(); X.globalAlpha = 1; }
    }
    for (const l of V.luces) { const y = piso(l.d), q = l.q ? 1 : .55 + .2 * Math.sin(t * .006 + l.x); X.globalAlpha = q * .5; const g2 = sello('#ffe9a8'); X.drawImage(g2, l.x - 74, y - 250, 148, 300); X.globalAlpha = 1; luz(X, l.x, y - 2, 90, '#ffe9a8', q); X.strokeStyle = l.q ? '#ffffff' : '#ffd154'; X.lineWidth = 6; X.beginPath(); X.ellipse(l.x, y - 2, 46 + Math.sin(t * .006) * 3, 11, 0, 0, 6.284); X.stroke(); }
    for (const q of I.pel) { const y = piso(q.d), corre = q.e === 0; this.sprite('pelusa' + (q.e === 3 ? 3 : q.e === 2 ? (t % 260 < 130 ? 2 : 0) : t % 300 < 150 ? 0 : 1), q.x, y - (corre ? Math.abs(Math.sin(t * .012 + q.id)) * 13 : 0) - (q.e === 3 ? 30 : 0), .92, q.e === 2 ? Math.sin(t * .03) * .07 : 0, q.dir || 1); }
  }
  gente(X, V, t, ms) {
    const L = [...this.ult.values()].sort((a, b) => (a.id === this.yo) - (b.id === this.yo) || a.y - b.y);
    for (const e of L) {
      const T = this.tit.get(e.id); if (!T) continue; T.mueve(e, ms, t);
      if (T.dash > 0) { T.dash -= ms; T.estela.push([e.x, e.y]); if (T.estela.length > 5) T.estela.shift(); for (const [i, p] of T.estela.entries()) { X.save(); X.globalAlpha = .08 + i * .05; T.dibuja(X, { ...e, x: p[0], y: p[1], inv: 0 }, t); X.restore(); X.globalAlpha = 1; } } else if (T.estela.length) T.estela.length = 0;
      T.dibuja(X, e, t); const h = e.hace;
      if (e.carga && !e.caido) { const k = e.carga === 'saco' ? .74 : e.carga === 'parche' ? .8 : .92, q = e.carga === 'parche' ? -60 : -26 - T.bob * .5, tr = e.mov >= 2; this.sprite(e.carga, e.x + T.flip * (tr ? 0 : 27), e.y + q + (tr ? -14 : 0), k, h?.q === 'apagar' ? Math.sin(t * .05) * .06 : 0, T.flip < 0 ? -1 : 1); }
      else if (h && ['reparar', 'conectar'].includes(h.q)) this.sprite('llave', e.x + T.flip * 36, e.y - 46, .56, T.flip * (.95 + Math.sin(t * .02) * .5));
    }
  }
  broche(id) { const T = this.tit.get(id), e = this.ult.get(id); return T && e ? T.broche_(e) : null; }
  hilos(X, V, t) {
    const color = id => BROCHES[this.tit.get(id)?.broche]?.c || BROCHES.luz.c;
    for (const f of V.fallas) if (f.tipo === 'cable') {
      const [A, B] = [CAJAS[f.a], CAJAS[f.b]].map(c => [c.x, piso(c.d) - c.h]), a = f.qa && this.broche(f.qa), b = f.qb && this.broche(f.qb);
      if (a && b) hilo(X, [A, a, b, B], color(f.qa), t, 1 + f.p * .5); else { X.setLineDash([4, 22]); X.lineCap = 'round'; X.strokeStyle = '#ffe98a'; X.globalAlpha = .35 + .2 * Math.sin(t * .006); X.lineWidth = 7; X.beginPath(); X.moveTo(...A); X.quadraticCurveTo((A[0] + B[0]) / 2 + 60, (A[1] + B[1]) / 2, ...B); X.stroke(); X.setLineDash([]); X.globalAlpha = 1; if (a) hilo(X, [A, a], color(f.qa), t, .8); if (b) hilo(X, [b, B], color(f.qb), t, .8); }
    }
    // dos que ayudan en lo mismo también quedan unidos
    const L = [...this.ult.values()]; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j]; if (a.hace && b.hace && a.hace.id === b.hace.id && a.hace.q !== 'conectar' && a.hace.q !== 'enlazar') hilo(X, [this.broche(a.id), this.broche(b.id)], color(a.id), t, .7); }
    for (const p of L) if (p.hace?.q === 'levantar') { const b = this.broche(p.hace.id), c = this.ult.get(p.hace.id); if (b && c) hilo(X, [this.broche(p.id), [c.x, c.y - 40]], color(p.id), t, .8); }
    if (V.luces.length || this.final?.q === 'fragmento' || this.final?.frag) {
      const on = V.luces.filter(l => l.q).map(l => this.broche(l.q)).filter(Boolean), y = this.final ? 330 : mezcla(-560, 330, V.enlaceP), u = this.final ? 1 : V.enlaceP, F = [700, y];
      if (on.length) { on.sort((a, b) => a[0] - b[0]); for (const p of on) hilo(X, [p, F], ['#ffe0a0', '#fffdf0'], t, .55 + u * .6); if (on.length > 1) hilo(X, on, ['#fff0bd', '#fffdf0'], t, .8 + u * .7); }
      luz(X, 700, y, 260 + u * 200, '#ffb95e', .55 + u * .4); this.sprite('fragmento', 700, y, 1.5 + u * .5 + Math.sin(t * .005) * .05, Math.sin(t * .0016) * .25);
    }
  }
  /** Lo que solo Ola alcanza a ver. */
  repuesto(X, q, t) { const y = piso(q.d) - 44 + Math.sin(t * .005) * 6, a = q.t < 4000 ? .4 + .6 * Math.abs(Math.sin(t * .012)) : 1; luz(X, q.x, y, 72, '#8ffbe6', .7 * a); X.globalAlpha = a; this.sprite('llave', q.x, y, .64, .7 + Math.sin(t * .003) * .2); X.fillStyle = '#e9fffb'; for (let i = 0; i < 3; i++) { const b = t * .002 + i * 2.1; destello(X, q.x + Math.cos(b) * 40, y + Math.sin(b * 1.3) * 30, 9 + 4 * Math.sin(t * .01 + i)); } X.globalAlpha = 1; }
  tesoro(X, q, t) { const y = piso(q.d) - 46 + Math.sin(t * .004) * 7, a = q.t < 4000 ? .4 + .6 * Math.abs(Math.sin(t * .012)) : 1; luz(X, q.x, y, 84, '#ffe98a', .75 * a); X.globalAlpha = a; this.sprite('t_' + q.n, q.x, y, .82, Math.sin(t * .003) * .16); X.globalAlpha = 1; X.fillStyle = '#fffbe0'; for (let i = 0; i < 3; i++) { const b = t * .0016 + i * 2.1; destello(X, q.x + Math.cos(b) * 46, y + Math.sin(b * 1.3) * 34, 9 + 5 * Math.sin(t * .008 + i)); } }

  oscurece(X, V, I, t, nave) {
    const o = this.osc, x = o.getContext('2d'), k = o.width / this.W; x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, o.width, o.height); x.fillStyle = `rgba(9,4,24,${.8 * this.sombra})`; x.fillRect(0, 0, o.width, o.height); x.globalCompositeOperation = 'destination-out';
    const S = sello('#ffffff'), foco = (wx, wy, r) => { const [a, b] = this.aPantalla(wx, wy), q = r * this.cam.z * k; x.drawImage(S, a * k - q, b * k - q, q * 2, q * 2); };
    for (const p of this.ult.values()) { const b = this.broche(p.id); if (b) { foco(b[0], b[1], 330 + Math.sin(t * .004 + p.id) * 10); foco(b[0], b[1], 180); } }
    foco(700, 1370, 330); foco(700, 300, 260); for (const f of V.fallas) if (f.tipo === 'fuego') foco(f.x, piso(f.d) - 40, 230); else if (f.tipo === 'cable') for (const c of [CAJAS[f.a], CAJAS[f.b]]) foco(c.x, piso(c.d) - c.h, 200);
    x.globalCompositeOperation = 'source-over'; X.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); X.imageSmoothingEnabled = true; X.drawImage(o, 0, 0, this.W, this.H); nave();
  }
  escudo(X, V, I, t, op, angulo) {
    const on = V.escudo.on, f = op && angulo !== null ? angulo : I.esc, gr = lim(.42 / this.cam.z, 1, 2);
    if (on > .02 && !this.final) {
      const arco = (a, b) => { X.beginPath(); for (let q = a; q <= b; q += 4) X[q === a ? 'moveTo' : 'lineTo'](...enElipse(q)); }; X.lineCap = 'round';
      X.strokeStyle = '#7ff0dc'; X.globalAlpha = .13 * on; X.lineWidth = 8 * gr; X.beginPath(); X.ellipse(ESCUDO.x, ESCUDO.y, ESCUDO.a, ESCUDO.b, 0, 0, 6.284); X.stroke();
      const m = ESCUDO.media; for (const [w, a, c] of [[74, .16, '#45d6c4'], [40, .36, '#7ff0dc'], [15, .95, '#f0fffb']]) { X.strokeStyle = c; X.globalAlpha = a * on; X.lineWidth = w * gr * (1 + Math.sin(t * .008) * .06); arco(f - m, f + m); X.stroke(); } X.globalAlpha = 1;
    }
    for (const r of I.rocas) {
      const [x, y] = enElipse(r.f, r.r), k = gr * 1.25; if (r.r > 2.5) continue;
      if (!r.e) { const [a, b] = enElipse(r.f, r.r + .3 / 1); X.globalAlpha = .3; X.strokeStyle = '#c9a6ff'; X.lineCap = 'round'; X.lineWidth = 62 * k; X.beginPath(); X.moveTo(x, y); X.lineTo(mezcla(x, a, .55), mezcla(y, b, .55)); X.stroke(); X.globalAlpha = .16; X.beginPath(); X.moveTo(x, y); X.lineTo(a, b); X.stroke(); X.globalAlpha = 1; }
      this.sprite('roca' + r.forma, x, y, k * (r.e ? 1 : 1.05), t * .0022 * (r.id % 2 ? 1 : -1) * (r.e ? 4 : 1));
      if (op && !r.e && r.r > 1.05) { const [a, b] = enElipse(r.f, 1.0), g = (r.f + 180) * RAD; X.save(); X.translate(a, b); X.rotate(g); X.globalAlpha = .55 + .45 * Math.sin(t * .015); X.fillStyle = '#ff5f6d'; X.beginPath(); X.moveTo(0, 26 * gr); X.lineTo(-19 * gr, -14 * gr); X.lineTo(19 * gr, -14 * gr); X.fill(); X.restore(); X.globalAlpha = 1; }
    }
  }

  /** Dónde va el globo de cada cosa pendiente. */
  pendientes(V) {
    const L = [], quien = id => V.activos.some(p => p.hace?.id === id), fuegos = new Set();
    for (const f of V.fallas) {
      const y = piso(f.d);
      if (f.tipo === 'fuga') L.push({ n: 'b_llave', x: f.x, y: y - 150, d: f.d, id: f.id, p: f.p, on: quien(f.id), o: f }); else if (f.tipo === 'grieta') L.push({ n: 'b_parche', x: f.x + f.f * 6, y: y - 172, d: f.d, id: f.id, p: f.p, on: quien(f.id), o: f });
      else if (f.tipo === 'fuego') { const k = f.d + ':' + Math.round(f.x / 230); if (fuegos.has(k)) continue; fuegos.add(k); L.push({ n: 'b_extintor', x: f.x, y: y - 112, d: f.d, id: f.id, p: f.p, on: quien(f.id), o: f }); }
      else for (const l of [0, 1]) { const c = CAJAS[l ? f.b : f.a]; L.push({ n: 'b_cable', x: c.x, y: y * 0 + piso(c.d) - c.h - 46, d: c.d, id: f.id, p: f.p, on: !!(l ? f.qb : f.qa), l, o: f }); }
    }
    for (const p of V.activos) if (p.caido) { const e = this.ult.get(p.id); L.push({ n: 'b_mano', x: e.x, y: e.y - 96, d: p.d, id: p.id, p: p.ayuda, on: V.activos.some(q => q.hace?.q === 'levantar' && q.hace.id === p.id), yo: p.id === this.yo, o: { tipo: 'caido' } }); }
    if (V.presion < 42 && V.fase === 'juego') L.push({ n: 'b_saco', x: 700, y: 1226, d: 3, id: -1, p: 0, on: V.activos.some(p => p.carga === 'saco'), o: { tipo: 'caldera' } });
    if (!V.escudo.op && V.rocas.some(r => !r[5]) && !V.fallas.some(f => f.tipo === 'cable')) L.push({ n: 'b_escudo', x: 700, y: 372, d: 0, id: -2, p: 0, on: false, o: { tipo: 'escudo' } });
    return L;
  }
  avisos(X, V, t, meta, op, yo) {
    if (op) return; const L = (this.lista = this.pendientes(V)), k = lim(.44 / this.cam.z, .85, 1.5);
    for (const b of L) { if (b.yo) continue; const n = b.o.nace ? lim((t - b.o.nace) / 300, 0, 1) : 1, pul = b.on ? .82 : 1 + .07 * Math.sin(t * .008 + b.x); X.globalAlpha = b.on ? .7 : 1; this.sprite(b.n, b.x, b.y + (b.on ? 0 : Math.sin(t * .006 + b.x) * 5), k * pul * n * .92); X.globalAlpha = 1; }
    for (const b of L) if (b.p > .01) this.anilloP(X, b.x, b.y - 43 * k * (b.on ? .8 : 1), 52 * k * (b.on ? .86 : 1), b.p, b.n === 'b_mano' ? '#ff5f6d' : '#ffd154');
    if (V.prox && this.tit.get(this.yo)?.char === 'nube') { const p = V.prox, en = p.tipo === 'cable' ? [CAJAS[p.b]].concat([CAJAS.find(c => c.d === p.d && Math.abs(c.x - p.x) < 5)]).filter(Boolean) : [p]; for (const q of en) { const y = piso(q.d) - 120; X.globalAlpha = .45 + .3 * Math.sin(t * .01); X.strokeStyle = '#c9b0ff'; X.lineWidth = 6; X.setLineDash([14, 12]); X.beginPath(); X.arc(q.x, y, 44, t * .002, t * .002 + 6.284); X.stroke(); X.setLineDash([]); X.globalAlpha = .8; X.fillStyle = '#e6dcff'; X.font = '34px "Bagel Fat One"'; X.textAlign = 'center'; X.fillText(String(Math.ceil(p.en / 1000)), q.x, y + 12); X.globalAlpha = 1; } }
    // lo que haría tu botón
    if (meta && meta.hacer !== 'dejar' && meta.hacer !== 'soltarPuesto' && !yo?.hace) { const y = piso(meta.d); X.strokeStyle = '#fff8ec'; X.lineWidth = 5; X.globalAlpha = .55 + .35 * Math.sin(t * .01); X.beginPath(); X.ellipse(meta.x, y - 1, 52, 12, 0, 0, 6.284); X.stroke(); X.globalAlpha = 1; }
    if (this.guia) { const g = this.guia, y = g.y ?? piso(g.d) - 150, s = Math.sin(t * .008) * 12; X.fillStyle = '#ffd154'; X.strokeStyle = '#2b1836'; X.lineWidth = 9; X.lineJoin = 'round'; X.save(); X.translate(g.x, y + s); X.scale(k * 1.15, k * 1.15); X.beginPath(); X.moveTo(0, 30); X.lineTo(-30, -6); X.lineTo(-13, -6); X.lineTo(-13, -42); X.lineTo(13, -42); X.lineTo(13, -6); X.lineTo(30, -6); X.closePath(); X.stroke(); X.fill(); X.restore(); }
  }
  anilloP(X, x, y, r, p, c) { X.lineCap = 'round'; X.strokeStyle = '#2b1836'; X.lineWidth = r * .24; X.globalAlpha = .6; X.beginPath(); X.arc(x, y, r, 0, 6.284); X.stroke(); X.globalAlpha = 1; X.strokeStyle = c; X.lineWidth = r * .17; X.beginPath(); X.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + lim(p, 0, 1) * 6.284); X.stroke(); }
  nombres(X, V, t) {
    const k = lim(.44 / this.cam.z, .8, 1.7);
    for (const e of this.ult.values()) {
      const T = this.tit.get(e.id); if (!T) continue; const y = e.y - (e.caido ? 74 : T.alto) - 20, g = this.gestos.get(e.id);
      if (e.id === this.yo && !this.final) { const q = Math.sin(t * .006) * 5; X.fillStyle = T.color; X.strokeStyle = '#2b1836'; X.lineWidth = 7 * k; X.lineJoin = 'round'; X.beginPath(); X.moveTo(e.x, y + 8 + q); X.lineTo(e.x - 17 * k, y - 15 * k + q); X.lineTo(e.x + 17 * k, y - 15 * k + q); X.closePath(); X.stroke(); X.fill(); }
      else if (T.nick) { X.font = `700 ${21 * k}px "Gabarito Variable", sans-serif`; const w = X.measureText(T.nick).width + 20 * k; X.globalAlpha = .82; X.fillStyle = '#2b1836'; pastilla(X, e.x - w / 2, y - 20 * k, w, 29 * k, 14 * k); X.fill(); X.globalAlpha = 1; X.fillStyle = '#fff8ec'; X.textAlign = 'center'; X.fillText(T.nick, e.x, y + 1.5 * k); }
      if (g) { const u = (t - g.t) / 2400; if (u > 1) { this.gestos.delete(e.id); continue; } const q = u < .08 ? u / .08 : u > .88 ? (1 - u) / .12 : 1, yy = y - 58 * k; X.save(); X.translate(e.x, yy); X.scale(q * k, q * k); X.font = '30px "Bagel Fat One"'; const w = X.measureText(g.texto).width + 38; X.fillStyle = '#fff8ec'; pastilla(X, -w / 2, -32, w, 50, 20); X.fill(); X.beginPath(); X.moveTo(-10, 16); X.lineTo(10, 16); X.lineTo(0, 32); X.fill(); X.fillStyle = '#2b1836'; X.textAlign = 'center'; X.fillText(g.texto, 0, 4); X.restore(); }
    }
  }
  /** Lo pendiente que quedó fuera de cuadro se asoma por la orilla. */
  orillas(X, V, t) {
    const { W, H, margen: m } = this, x0 = 38, x1 = W - 38, y0 = m.arriba + 44, y1 = H - m.abajo - 26;
    for (const b of this.lista || []) { if (b.on || b.yo) continue; const [px, py] = this.aPantalla(b.x, b.y - 40); if (px > 6 && px < W - 6 && py > m.arriba - 4 && py < H - m.abajo + 8) continue; const x = lim(px, x0, x1), y = lim(py, y0, y1), a = Math.atan2(py - y, px - x), q = 1 + .08 * Math.sin(t * .01); X.save(); X.translate(x, y); X.scale(q, q); X.fillStyle = '#ff5f6d'; X.beginPath(); X.arc(0, 0, 25, 0, 6.284); X.fill(); X.rotate(a); X.beginPath(); X.moveTo(38, 0); X.lineTo(20, -13); X.lineTo(20, 13); X.fill(); X.rotate(-a); X.fillStyle = '#fff8ec'; X.beginPath(); X.arc(0, 0, 20, 0, 6.284); X.fill(); this.sprite(b.n, 0, 19, .44); X.restore(); }
  }
}
/** Deja las imágenes listas mientras la gente elige personaje. */
export const precarga = chars => { for (const f of ['nave', 'cosas', 'espacio']) imagen(`/img/juego/${f}.webp`).catch(() => {}); cargarTiteres(chars).catch(() => {}); };
export { DURA };
