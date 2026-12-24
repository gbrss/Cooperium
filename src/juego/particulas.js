import { bolita, destello, estrella, lim } from './base.js';
const COL = ['#ff5f6d', '#ffd154', '#45d6c4', '#ff7fa6', '#a68bea', '#fff8ec', '#ff9a4d'];
/** Efectos cortos: vapor, chispas, espuma, confeti, anillos y textos que suben. */
export class Particulas {
  constructor() { this.l = []; this.tope = 420; }
  pon(p) { if (this.l.length < this.tope) this.l.push({ e: 0, vx: 0, vy: 0, g: 0, r: 8, r1: null, a: 1, giro: 0, vg: 0, ...p }); }
  vapor(x, y, dx, dy, f = 1) { this.pon({ q: 'bola', x: x + (Math.random() - .5) * 10, y, vx: dx * (120 + Math.random() * 110) * f, vy: dy * (110 + Math.random() * 90) * f - 30, r: 7 + Math.random() * 7, r1: 34 + Math.random() * 22, v: 620 + Math.random() * 380, a: .72, roce: 2.2 }); }
  humo(x, y, f = 1) { this.pon({ q: 'bola', x: x + (Math.random() - .5) * 26, y, vx: (Math.random() - .5) * 30, vy: -60 - Math.random() * 50, r: 8 * f, r1: 30 * f, v: 900 + Math.random() * 500, a: .32, tinte: 1 }); }
  espuma(x, y, dir) { for (let i = 0; i < 2; i++) this.pon({ q: 'bola', x, y: y + (Math.random() - .5) * 8, vx: dir * (260 + Math.random() * 190), vy: 10 + Math.random() * 100, g: 240, r: 6 + Math.random() * 5, r1: 17 + Math.random() * 9, v: 380 + Math.random() * 220, a: .95, roce: 1.4 }); }
  chispas(x, y, n = 8, c = '#ffe98a', f = 1) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = (120 + Math.random() * 260) * f; this.pon({ q: 'raya', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, g: 620, r: 3 + Math.random() * 2, v: 260 + Math.random() * 280, c }); } }
  brillos(x, y, n = 6, c = '#fff8d8', radio = 40) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, d = Math.random() * radio; this.pon({ q: 'brillo', x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, vy: -30 - Math.random() * 40, r: 7 + Math.random() * 10, v: 450 + Math.random() * 450, c, d: Math.random() * 160 }); } }
  estallido(x, y, c = '#ffd154', n = 12, f = 1) { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + Math.random() * .3, v = (170 + Math.random() * 190) * f; this.pon({ q: 'estrella', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 260, r: 6 + Math.random() * 8, r1: 1, v: 520 + Math.random() * 280, c, giro: Math.random() * 6, vg: (Math.random() - .5) * 9, roce: 1.8 }); } this.anillo(x, y, c, 90 * f); }
  anillo(x, y, c = '#fff8ec', r = 90, v = 420) { this.pon({ q: 'anillo', x, y, r: 12, r1: r, v, c }); }
  corazones(x, y, n = 5) { for (let i = 0; i < n; i++) this.pon({ q: 'corazon', x: x + (Math.random() - .5) * 60, y: y - Math.random() * 40, vx: (Math.random() - .5) * 40, vy: -80 - Math.random() * 60, r: 9 + Math.random() * 6, v: 800 + Math.random() * 400, c: '#ff5f6d', d: i * 70 }); }
  polvo(x, y, dir = 0) { for (let i = 0; i < 3; i++) this.pon({ q: 'bola', x: x + (Math.random() - .5) * 20, y: y - 4, vx: -dir * (30 + Math.random() * 50) + (Math.random() - .5) * 40, vy: -20 - Math.random() * 20, r: 4, r1: 12 + Math.random() * 6, v: 300 + Math.random() * 160, a: .3 }); }
  confeti(x, y, n = 60, w = 900) { for (let i = 0; i < n; i++) this.pon({ q: 'papel', x: x + (Math.random() - .5) * w, y: y - Math.random() * 300, vx: (Math.random() - .5) * 160, vy: 60 + Math.random() * 160, g: 120, r: 8 + Math.random() * 8, v: 1900 + Math.random() * 1300, c: COL[i % 7], giro: Math.random() * 6, vg: (Math.random() - .5) * 14, roce: .5 }); }
  texto(x, y, t, c = '#fff8ec', tam = 40) { this.pon({ q: 'texto', x, y, vy: -70, r: tam, v: 1100, c, t }); }
  mueve(ms) {
    const s = ms / 1000; let j = 0;
    for (const p of this.l) {
      if (p.d > 0) { p.d -= ms; this.l[j++] = p; continue; }
      p.e += ms; if (p.e >= p.v) continue; if (p.roce) { const k = Math.max(0, 1 - p.roce * s); p.vx *= k; p.vy *= k; }
      p.vy += p.g * s; p.x += p.vx * s; p.y += p.vy * s; p.giro += p.vg * s; this.l[j++] = p;
    }
    this.l.length = j;
  }
  dibuja(x) {
    const B = bolita();
    for (const p of this.l) {
      if (p.d > 0) continue; const u = p.e / p.v, r = p.r1 === null ? p.r : p.r + (p.r1 - p.r) * (1 - (1 - u) ** 2); x.globalAlpha = p.a * (u > .55 ? (1 - u) / .45 : 1);
      if (p.q === 'bola') { if (p.tinte) x.globalAlpha *= .8; x.drawImage(B, p.x - r, p.y - r, r * 2, r * 2); }
      else if (p.q === 'raya') { x.strokeStyle = p.c; x.lineWidth = r; x.lineCap = 'round'; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x - p.vx * .035, p.y - p.vy * .035); x.stroke(); }
      else if (p.q === 'brillo') { x.fillStyle = p.c; destello(x, p.x, p.y, r * Math.sin(u * Math.PI)); }
      else if (p.q === 'estrella') { x.fillStyle = p.c; estrella(x, p.x, p.y, r, p.giro); }
      else if (p.q === 'anillo') { x.strokeStyle = p.c; x.lineWidth = 9 * (1 - u) + 1; x.globalAlpha = 1 - u; x.beginPath(); x.arc(p.x, p.y, r, 0, 6.284); x.stroke(); }
      else if (p.q === 'papel') { x.fillStyle = p.c; x.save(); x.translate(p.x, p.y); x.rotate(p.giro); x.scale(1, Math.cos(p.e * .012 + p.r)); x.fillRect(-r * .5, -r * .8, r, r * 1.6); x.restore(); }
      else if (p.q === 'corazon') { x.fillStyle = p.c; x.beginPath(); x.moveTo(p.x, p.y + r * .8); x.bezierCurveTo(p.x - r * 1.5, p.y - r * .2, p.x - r * .7, p.y - r * 1.3, p.x, p.y - r * .5); x.bezierCurveTo(p.x + r * .7, p.y - r * 1.3, p.x + r * 1.5, p.y - r * .2, p.x, p.y + r * .8); x.fill(); }
      else if (p.q === 'texto') { const k = u < .14 ? .5 + u / .14 * .65 : lim(1.15 - (u - .14) * .6, 1, 1.15); x.font = `${p.r * k}px "Bagel Fat One"`; x.textAlign = 'center'; x.lineJoin = 'round'; x.lineWidth = p.r * .26; x.strokeStyle = '#2b1836'; x.strokeText(p.t, p.x, p.y); x.fillStyle = p.c; x.fillText(p.t, p.x, p.y); }
    }
    x.globalAlpha = 1;
  }
}
