// Partidas de muestra con las mismas reglas y el mismo dibujo del juego, manejadas por robots.
import { Escena } from "../juego/nave/Escena.js";
import { EscenaCocina } from "../juego/cocina/Escena.js";
import { crear } from "../../shared/partidas.js";
import { PERSONAJES, LISTA } from "../../shared/personajes.js";

const CASCOS = ["burbuja", "cafetera", "antenas", "pecera", "galaxia"], MUNDO = { nave: [Escena, ["n4", "n2", "n3"], 420], cocina: [EscenaCocina, ["c4", "c2", "c3"], 260] };
export class Demo {
  /** pinta(vista) actualiza el tablero chico de encima. */
  constructor(cv, mundo, pinta) { const [Dibujo, niveles, antes] = MUNDO[mundo]; Object.assign(this, { pinta, niveles, antes, vez: 0, on: false }); this.E = new Dibujo(cv); this.E.todo = true; this.E.margen = { arriba: 62, abajo: 0, lados: 0 }; }
  async cargar() { this.nueva(); await this.E.cargar({ nivel: this.sim.nivel, gente: this.gente, yo: -1 }); this.lista = 1; this.avanza(1); new ResizeObserver(() => { this.E.medir(); }).observe(this.E.cv); this.cuadro(performance.now(), true); }
  nueva() {
    const nivel = this.niveles[this.vez++ % this.niveles.length]; this.gente = LISTA.map((char, i) => ({ id: i + 1, char, nick: PERSONAJES[char].n, bot: 1, casco: CASCOS[(i + this.vez) % 5], broche: "luz" }));
    this.sim = crear({ nivel, semilla: Math.floor(Math.random() * 1e9), gente: this.gente }); this.acaba = 0;
    for (let i = 0; i < this.antes && !this.sim.fin; i++) this.sim.tick(50); this.sim.vaciar(); // empieza con la cosa ya andando
    if (this.lista) { Object.assign(this.E, { buf: [], desfase: undefined, final: null, vista: null }); this.E.cambia(nivel); }
  }
  avanza(n) { const N = this.sim, a = performance.now(); for (let i = 0; i < n && !N.fin; i++) N.tick(50); const ev = N.vaciar(); this.E.recibir(N.foto(), a); for (const v of ev) this.E.evento(v, a); }
  corre(on) { if (on === this.on) return; this.on = on; if (on) { this.ult = this.tic = performance.now(); this.raf = requestAnimationFrame((t) => this.cuadro(t)); } else cancelAnimationFrame(this.raf); }
  cuadro(t, uno) {
    if (!uno) { if (!this.on) return; this.raf = requestAnimationFrame((q) => this.cuadro(q)); if (t - this.ult < 30) return; } // 30 cuadros bastan aquí y cuidan la batería
    const ms = Math.min(70, Math.max(1, t - (this.ult ?? t))); this.ult = t; let k = Math.floor((t - (this.tic ?? t)) / 50); if (k > 6) { this.tic = t; k = 1; } else if (k > 0) this.tic += k * 50; if (k > 0) this.avanza(k);
    if (this.sim.fin && !this.acaba) this.acaba = t; if (this.acaba && t - this.acaba > 3600) { this.nueva(); this.avanza(1); }
    this.E.dibujar(t, ms, null, { retraso: 90 }); if (this.E.vista) this.pinta(this.E.vista);
  }
}
