// Conexión con la sala. Si se corta, vuelve sola al mismo lugar.
const FINAL = { 4001: 'Primero elige tu apodo.', 4003: 'Quien creó la sala te sacó.', 4004: 'Esa sala ya no existe.', 4005: 'La sala está llena.', 4009: 'Abriste la sala en otra parte.' };
export class Red {
  constructor(codigo) { this.codigo = codigo; this.oye = new Set(); this.intentos = 0; this.vivo = true; this.abrio = false; this.conecta(); this.latido = setInterval(() => { if (this.ws?.readyState === 1) { this.ws.send('ping'); if (performance.now() - this.ultimo > 25000) this.ws.close(); } }, 9000); this.vuelve = () => { if (document.visibilityState === 'visible' && this.vivo && this.ws?.readyState > 1) { clearTimeout(this.t); this.conecta(); } }; document.addEventListener('visibilitychange', this.vuelve); addEventListener('online', this.vuelve); }
  al(f) { this.oye.add(f); return () => this.oye.delete(f); }
  di(m) { for (const f of [...this.oye]) f(m); }
  conecta() {
    const ws = (this.ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws/${this.codigo}`)); this.ultimo = performance.now();
    ws.onopen = () => { this.intentos = 0; this.abrio = true; this.ultimo = performance.now(); this.di({ t: 'red', on: true }); };
    ws.onmessage = e => { this.ultimo = performance.now(); if (e.data === 'pong') return; let m; try { m = JSON.parse(e.data); } catch { return; } this.di(m); };
    ws.onclose = e => { if (ws !== this.ws || !this.vivo) return; if (FINAL[e.code]) { this.vivo = false; this.limpia(); return this.di({ t: 'fuera', codigo: e.code, texto: FINAL[e.code] }); } this.di({ t: 'red', on: false }); if (!this.abrio && this.intentos === 2) fetch('/api/yo').then(r => r.json()).then(j => { if (!j.yo && this.vivo) { this.vivo = false; this.limpia(); this.di({ t: 'fuera', codigo: 4001, texto: FINAL[4001] }); } }).catch(() => {}); this.t = setTimeout(() => this.vivo && this.conecta(), Math.min(6000, 350 * 2 ** this.intentos++)); };
  }
  enviar(m) { if (this.ws?.readyState === 1) this.ws.send(JSON.stringify(m)); }
  limpia() { clearInterval(this.latido); clearTimeout(this.t); document.removeEventListener('visibilitychange', this.vuelve); removeEventListener('online', this.vuelve); }
  cerrar() { this.vivo = false; this.limpia(); this.oye.clear(); this.ws?.close(1000); }
}
