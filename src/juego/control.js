// Palanca táctil, teclado y mando. Todo termina en lo mismo: una dirección y tres botones.
const TECLAS = { ArrowLeft: 'izq', KeyA: 'izq', ArrowRight: 'der', KeyD: 'der', ArrowUp: 'arr', KeyW: 'arr', ArrowDown: 'aba', KeyS: 'aba' };
const ACCION = new Set(['Space', 'Enter', 'KeyE', 'KeyJ']), HABIL = new Set(['ShiftLeft', 'ShiftRight', 'KeyK', 'KeyQ']);
export class Control {
  /** zona: donde se apoya el pulgar; base y perilla: el dibujo de la palanca. */
  constructor({ zona, base, perilla, boton, habilidad, al }) {
    Object.assign(this, { zona, base, perilla, boton, habilidad, al, t: { izq: 0, der: 0, arr: 0, aba: 0 }, j: [0, 0], dedo: null, bajo: false, tactil: false }); this.ac = new AbortController(); const o = { signal: this.ac.signal }, no = e => e.preventDefault();
    zona.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button) return; no(e); if (this.dedo !== null) return; this.dedo = e.pointerId; this.tactil = e.pointerType !== 'mouse'; const r = zona.getBoundingClientRect(); this.o = [e.clientX, e.clientY]; this.t0 = performance.now(); this.movio = 0; const b = base.offsetWidth / 2; this.c = [Math.max(b + 6, Math.min(r.width - b, e.clientX - r.left)), Math.max(b, Math.min(r.height - b - 6, e.clientY - r.top))]; this.o = [r.left + this.c[0], r.top + this.c[1]]; base.style.transform = `translate(${this.c[0] - b}px, ${this.c[1] - b}px)`; base.dataset.on = '1'; try { zona.setPointerCapture(e.pointerId); } catch {} this.mueve(e); }, o);
    zona.addEventListener('pointermove', e => { if (e.pointerId === this.dedo) this.mueve(e); }, o);
    const suelta = e => { if (e.pointerId !== this.dedo) return; this.dedo = null; this.j = [0, 0]; perilla.style.transform = ''; delete base.dataset.on; base.style.transform = ''; if (e.type === 'pointerup' && this.movio < 9 && performance.now() - this.t0 < 260) al.toque?.(e.clientX, e.clientY); };
    for (const n of ['pointerup', 'pointercancel']) zona.addEventListener(n, suelta, o);
    const pulsa = (el, baja, sube) => { if (!el) return; el.addEventListener('pointerdown', e => { no(e); try { el.setPointerCapture(e.pointerId); } catch {} el.dataset.on = '1'; baja(); }, o); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(n, () => { if (!el.dataset.on) return; delete el.dataset.on; sube?.(); }, o); el.addEventListener('contextmenu', no, o); };
    pulsa(boton, () => this.accion(true), () => this.accion(false)); pulsa(habilidad, () => al.habilidad());
    addEventListener('keydown', e => { if (e.target.closest?.('input,textarea,[role=dialog]') || e.metaKey || e.ctrlKey) return; const d = TECLAS[e.code]; if (d) { this.t[d] = 1; no(e); } else if (ACCION.has(e.code)) { no(e); if (!e.repeat) { boton && (boton.dataset.on = '1'); this.accion(true); } } else if (HABIL.has(e.code)) { if (!e.repeat) al.habilidad(); } else if (/^Digit[1-8]$/.test(e.code)) { if (!e.repeat) al.gesto?.(+e.code[5] - 1); } else if (e.code === 'KeyL') { if (!e.repeat) al.lata?.(); } else if (e.code === 'Escape') al.menu?.(); }, o);
    addEventListener('keyup', e => { const d = TECLAS[e.code]; if (d) this.t[d] = 0; else if (ACCION.has(e.code)) { boton && delete boton.dataset.on; this.accion(false); } }, o);
    addEventListener('blur', () => { this.t = { izq: 0, der: 0, arr: 0, aba: 0 }; this.accion(false); }, o);
  }
  accion(on) { if (on === this.bajo) return; this.bajo = on; this.al.accion(on); }
  mueve(e) { const R = this.base.offsetWidth * .42, x = e.clientX - this.o[0], y = e.clientY - this.o[1], d = Math.hypot(x, y), k = d > R ? R / d : 1; this.movio = Math.max(this.movio, d); this.perilla.style.transform = `translate(${x * k}px, ${y * k}px)`; const f = Math.min(1, d / R); this.j = d < 9 ? [0, 0] : [x / d * f, y / d * f]; }
  leer() {
    let x = this.t.der - this.t.izq, y = this.t.aba - this.t.arr; if (!x && !y) [x, y] = this.j;
    const g = navigator.getGamepads?.()[0]; if (g) { const e = (i) => Math.abs(g.axes[i]) > .25 ? g.axes[i] : 0, b = i => g.buttons[i]?.pressed ? 1 : 0; if (!x) x = e(0) || b(15) - b(14); if (!y) y = e(1) || b(13) - b(12); if (b(0) !== this.gA) { this.gA = b(0); this.accion(!!b(0)); } if (b(2) && !this.gB) this.al.habilidad(); this.gB = b(2); }
    return [x, y];
  }
  soltar() { this.ac.abort(); }
}
