// Personajes de juguete: cada uno son unas pocas piezas que el juego mueve para caminar, trepar, trabajar o caerse.
import LAM from './laminas/personajes.json';
import { PERSONAJES, LATA } from '../../shared/personajes.js';
import { imagen, estrella } from './base.js';

/** Broche de cada uno, en unidades de su dibujo. */
const PIN = { ola: [8, -150], cielo: [0, -214], pomelo: [50, -232], aji: [8, -112], nube: [2, -58], trigo: [0, -80], boldo: [0, -52], miga: [0, -94], lata: [0, -52] };
const ALTO = { miga: 300, trigo: 270, aji: 320, boldo: 226, ola: 310, pomelo: 486, cielo: 392, nube: 262, lata: 168 };
const SOLO_PIES = new Set(['trigo', 'nube', 'boldo']);
const imgs = {};
export const cargarTiteres = chars => Promise.all([...new Set(chars)].map(async c => { imgs[c] ||= await imagen(`/img/juego/${c}.webp`); }));

export class Titere {
  constructor({ id, char, nick = '', casco = 'burbuja', broche = 'luz' }, { escala = 1, gorro = null } = {}) {
    Object.assign(this, { id, char, nick, broche, L: LAM[char], esc: (PERSONAJES[char] || LATA).esc, color: (PERSONAJES[char] || LATA).c, flip: 1, fase: 0, bob: 0, sem: (id * 97) % 7, ojo: 1500 + (id * 733) % 2500, cae: 0, susto: 0, feliz: 0, estela: [], trabajo: 0 });
    this.esc *= escala; this.gorro = gorro; // en la cocina llevan gorro en vez de casco
    this.casco = LAM[char].c['casco_' + casco] ? casco : 'burbuja';
  }
  get alto() { return ALTO[this.char] * this.esc; }
  /** Dónde brilla su broche, en unidades del mundo. */
  broche_(e) { const [a, b] = PIN[this.char]; return [e.x + a * this.esc * this.flip, e.y + b * this.esc - this.bob]; }
  pieza(x, n) { const c = this.L.c[n]; if (c) x.drawImage(imgs[this.char], c[0], c[1], c[2], c[3], c[4], c[5], c[2] / this.L.k, c[3] / this.L.k); }
  pierna(x, n, giro, sube, corre = 0) { const c = this.L.c[n]; if (!c) return; const px = c[4] + c[2] / this.L.k / 2, py = c[5] + 6; x.save(); x.translate(px + corre, py - sube); x.rotate(giro); x.translate(-px, -py); this.pieza(x, n); x.restore(); }
  /** e: { x, y, dir, mov, hace, caido, inv, puesto, vx } */
  mueve(e, ms, t) {
    const s = ms / 1000; this.flip += ((e.mov === 2 || e.mov === 3 ? 1 : e.dir) - this.flip) * Math.min(1, s * 17);
    const camina = e.mov === 1, trepa = e.mov === 2; if (camina || trepa) this.fase += s * (camina ? 13.5 : 11); else this.fase += (Math.round(this.fase / Math.PI) * Math.PI - this.fase) * Math.min(1, s * 12);
    this.bob = camina ? Math.abs(Math.sin(this.fase)) * 6 : 0; this.cae += ((e.caido ? 1 : 0) - this.cae) * Math.min(1, s * 10); this.trabajo += ((e.hace ? 1 : 0) - this.trabajo) * Math.min(1, s * 12);
    this.ojo -= ms; if (this.ojo < -130) this.ojo = 1800 + Math.random() * 3200; if (this.susto > 0) this.susto -= ms; if (this.feliz > 0) this.feliz -= ms;
  }
  dibuja(x, e, t) {
    const S = this.esc, w = Math.sin(this.fase), camina = e.mov === 1, trepa = e.mov === 2 || e.mov === 3, resp = Math.sin(t * .0026 + this.sem * 2);
    x.save(); x.translate(e.x, e.y);
    if (!trepa) { x.globalAlpha = .28; x.fillStyle = '#120824'; x.beginPath(); x.ellipse(0, 2, 62 * S * 1.4, 9, 0, 0, 6.284); x.fill(); x.globalAlpha = 1; }
    if (e.inv && !e.caido && (t % 180) < 80) x.globalAlpha = .45;
    if (this.cae > .02) { x.translate(0, -26 * this.cae); x.rotate(-1.35 * this.cae * this.flip); x.translate(0, 26 * this.cae * .4); }
    const giro = trepa ? Math.sin(this.fase) * .055 : camina ? .045 * e.dir : this.trabajo * Math.sin(t * .021) * .035; if (giro) x.rotate(giro);
    const ap = 1 + (camina ? Math.abs(w) * .035 - .012 : resp * .011) + (this.feliz > 0 ? Math.abs(Math.sin(this.feliz * .012)) * .06 : 0);
    if (this.feliz > 0) x.translate(0, -Math.abs(Math.sin(this.feliz * .0095)) * 26);
    x.scale(S * (Math.abs(this.flip) < .08 ? .08 * Math.sign(this.flip || 1) : this.flip) * (2 - ap), S * ap); x.translate(0, -this.bob / S * .4);
    const c = this.L.c; if (!this.gorro) this.pieza(x, 'vidrio'); this.pieza(x, 'fondo');
    if (this.char === 'pomelo') { if (camina || trepa) { this.pierna(x, 'piernaI', -w * .4, Math.max(0, -w) * 14, -14); this.pierna(x, 'piernaI', w * .4, Math.max(0, w) * 14); } else { this.pieza(x, 'plegada'); this.pieza(x, 'piernaI'); } }
    else if (SOLO_PIES.has(this.char)) { this.pierna(x, 'piernaI', w * .12, Math.max(0, w) * 15, camina ? -w * 9 : 0); this.pierna(x, 'piernaD', w * .12, Math.max(0, -w) * 15, camina ? w * 9 : 0); }
    else { this.pierna(x, 'piernaI', camina ? w * .46 : 0, Math.max(0, w) * (trepa ? 18 : 11)); this.pierna(x, 'piernaD', camina ? -w * .46 : 0, Math.max(0, -w) * (trepa ? 18 : 11)); }
    x.translate(0, -this.bob / S * .6 - (camina ? 2 : 0));
    this.pieza(x, 'frente'); const cara = e.caido || this.ojo < 0 ? 'cara_shut' : this.susto > 0 ? 'cara_scared' : this.feliz > 0 ? 'cara_happy' : null; if (cara) this.pieza(x, cara);
    if (this.gorro) { const { img, k, c: g } = this.gorro; if (g) x.drawImage(img, g[0], g[1], g[2], g[3], g[4], g[5], g[2] / k, g[3] / k); } else this.pieza(x, 'casco_' + this.casco); this.pieza(x, 'encima'); x.restore();
    if (this.cae > .5) { x.fillStyle = '#ffd154'; for (let i = 0; i < 3; i++) { const a = t * .004 + i * 2.094; estrella(x, e.x - this.flip * this.alto * .62 + Math.cos(a) * 34, e.y - 62 + Math.sin(a) * 10, 8 + Math.sin(a) * 2, a); } }
  }
}
