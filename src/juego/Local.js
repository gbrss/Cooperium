// Solo con Lata: la misma partida que corre en el servidor, pero en tu equipo. Sirve sin conexión.
import { crear, premios } from '../../shared/partidas.js';
export class Local {
  constructor({ nivel, suave = false, yo, semilla = Math.floor(Math.random() * 1e9) }) {
    this.nave = crear({ nivel, semilla, suave, gente: [{ id: 1, ...yo }, { id: 100, char: 'lata', nick: 'Lata', bot: 1 }] }); this.gente = [{ id: 1, ...yo }, { id: 100, char: 'lata', nick: 'Lata' }]; this.local = true; this.quieta = false; this.desde = Infinity;
  }
  /** Entrega la foto inicial. El reloj parte recién con lista(), cuando ya cargó el dibujo. */
  abrir(al) { this.al = al; al({ t: 'inicio', nivel: this.nave.nivel, suave: this.nave.suave ? 1 : 0, yo: 1, en: 3600, gente: this.gente, foto: this.nave.foto() }); }
  lista(ms) { this.desde = performance.now() + ms; this.ult = this.desde; this.reloj = setInterval(() => this.paso(), 25); }
  pausa(on) { this.quieta = on; if (!on) this.ult = Math.max(this.ult, performance.now()); }
  paso() {
    const a = performance.now(); if (this.quieta) { this.ult = Math.max(a, this.desde); return; } if (a < this.desde) return; let k = Math.floor((a - this.ult) / 50); if (k <= 0) return; if (k > 5) { this.ult = a; k = 1; } else this.ult += k * 50;
    const n = this.nave; while (k-- > 0 && !n.fin) n.tick(50); const ev = n.vaciar(); this.al({ ...n.foto(), ...(ev.length && { ev }) });
    if (n.fin) { clearInterval(this.reloj); this.al({ t: 'fin', r: n.fin, premios: premios(n.fin.gente, n.fin.nivel), local: true }); }
  }
  enviar(m) {
    const n = this.nave; if (!Array.isArray(m) || n.fin || performance.now() < this.desde) return;
    if (m[0] === 'm') { if (!n.mover(1, m[1], m[2], m[3], m[4], m[5], m[6])) { const p = n.jug.get(1); this.al(['c', p.x, p.y, p.d, p.esc]); } }
    else if (m[0] === 'a') n.accion(1, !!m[1]); else if (m[0] === 'h') n.habilidad(1); else if (m[0] === 'g') n.gira(1, m[1]); else if (m[0] === 'o') n.orden({ q: m[1], id: m[2] | 0 });
  }
  cerrar() { clearInterval(this.reloj); this.al = () => {}; }
}
