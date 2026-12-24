// Estado compartido de la app: quién eres, tu avance y lo que queda por enviar cuando no hay conexión.
import { useEffect, useState } from 'preact/hooks';
import { logrosDe } from '../../shared/logros.js';
import { ORDEN, NIVELES, estrellasDe } from '../../shared/nave/niveles.js';

const lee = (k, d) => { try { return JSON.parse(localStorage.getItem('cooperium-' + k)) ?? d; } catch { return d; } };
export const guarda = (k, v) => { try { v === null ? localStorage.removeItem('cooperium-' + k) : localStorage.setItem('cooperium-' + k, JSON.stringify(v)); } catch {} };
export { lee };

export async function pide(ruta, datos) {
  let r; try { r = await fetch('/api' + ruta, datos === undefined ? {} : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(datos) }); } catch { throw Object.assign(new Error('Sin conexión'), { sinRed: true }); }
  const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(j.error || 'Algo falló. Intenta otra vez.'), { status: r.status }); return j;
}

export const E = { yo: lee('yo', null), google: false, cargado: false, enLinea: navigator.onLine !== false, avisos: [], pedidos: 0, ajustes: { sonido: 1, musica: 1, voces: 1, ...lee('ajustes', {}) } };
const oyentes = new Set();
export function cambia(o) { Object.assign(E, o); if (o.yo !== undefined) guarda('yo', o.yo); if (o.ajustes) guarda('ajustes', E.ajustes); for (const f of oyentes) f(); }
/** Vuelve a pintar el componente cuando cambia el estado compartido. */
export function usa() { const [, f] = useState(0); useEffect(() => { const g = () => f(n => n + 1); oyentes.add(g); return () => oyentes.delete(g); }, []); return E; }

let n = 0;
/** Mensaje breve arriba de todo. boton = { t, f }. */
export function avisa(t, { boton = null, tipo = '', dura = 4200, img = null } = {}) { const a = { id: ++n, t, boton, tipo, img }; cambia({ avisos: [...E.avisos.filter(x => x.t !== t).slice(-2), a] }); setTimeout(() => cierra(a.id), dura); return a.id; }
export const cierra = id => cambia({ avisos: E.avisos.filter(a => a.id !== id) });

export async function entrar() {
  try {
    let { yo, google } = await pide('/yo');
    // jugó sin conexión antes de tener cuenta en el servidor: se crea ahora
    if (!yo && E.yo?.local) ({ yo } = await pide('/invitado', { nick: E.yo.nick, char: E.yo.char }));
    cambia({ yo: yo || null, google, cargado: true, enLinea: true, pedidos: yo?.pedidos || 0 }); if (yo) await vacia();
  } catch (e) { cambia({ cargado: true, enLinea: !e.sinRed }); }
}
const VACIO = () => ({ avance: { solo: {}, coop: {} }, logros: [], tesoros: [], estrellas: 0, stats: {}, casco: 'burbuja', broche: 'luz' });
export async function crear(nick, char) {
  try { const { yo } = await pide('/invitado', { nick, char }); cambia({ yo }); return yo; }
  catch (e) { if (!e.sinRed) throw e; const yo = { id: null, local: 1, nick, char, codigo: '', google: false, ...VACIO() }; cambia({ yo, enLinea: false }); return yo; }
}
export async function mejora(datos) { const antes = E.yo; cambia({ yo: { ...antes, ...datos } }); if (antes.local) return; try { const { yo } = await pide('/yo', datos); cambia({ yo }); } catch (e) { if (!e.sinRed) { cambia({ yo: antes }); throw e; } } }

/* ---------- partidas en solitario ---------- */
export async function terminoSolo(r, char) {
  const yo = E.yo, fila = r.gente.find(g => g.id === 1), p = { uid: crypto.randomUUID?.() || String(Math.random()), nivel: r.nivel, char, gano: r.gano, seg: r.seg, casco: r.casco, km: r.km, combo: r.combo, tesoro: r.tesoro, e: fila.e };
  guarda('cola', [...lee('cola', []), p].slice(-10));
  try { return await vacia(true); } catch {
    // sin conexión: se calcula aquí lo mismo que hará el servidor
    const avance = structuredClone(yo.avance), old = avance.solo[r.nivel], st = { ...yo.stats }; for (const k in fila.e) st[k] = (st[k] || 0) + fila.e[k];
    if (r.gano || r.libre) avance.solo[r.nivel] = { e: Math.max(old?.e || 0, r.estrellas), m: r.libre ? Math.max(old?.m || 0, r.km) : Math.min(old?.m || 1e9, r.seg), v: (old?.v || 0) + 1 };
    const tesoros = r.tesoro && !yo.tesoros.includes(r.tesoro) ? [...yo.tesoros, r.tesoro] : yo.tesoros, logros = logrosDe({ r, yo: { ...fila, char }, st, modo: 'solo', avance, tesoros }).filter(l => !yo.logros.includes(l)), estrellas = sumaEstrellas(avance);
    cambia({ yo: { ...yo, avance, tesoros, logros: [...yo.logros, ...logros], estrellas, stats: st } }); return { antes: yo.estrellas, estrellas, logros, tesoro: tesoros !== yo.tesoros ? r.tesoro : null, cascos: [], sinRed: 1 };
  }
}
export async function vacia(quiere) {
  const cola = lee('cola', []); if (!cola.length || !E.yo || E.yo.local) { if (quiere) throw new Error('sin red'); return null; }
  const { guardadas, premio, yo } = await pide('/solo', { partidas: cola }); guarda('cola', lee('cola', []).filter(p => !guardadas.includes(p.uid))); cambia({ yo, enLinea: true }); return premio;
}
export const sumaEstrellas = av => ORDEN.reduce((s, n) => s + Math.max(av?.solo?.[n]?.e || 0, av?.coop?.[n]?.e || 0), 0);
/** Una misión se abre al completar la anterior, en solitario o en equipo. */
export const abierta = (yo, n) => { if (n === 'libre') return true; const i = ORDEN.indexOf(n); return i <= 0 || ['solo', 'coop'].some(m => yo?.avance?.[m]?.[ORDEN[i - 1]]?.e); };
export const siguiente = (yo, modo) => ORDEN.find(n => !yo?.avance?.[modo]?.[n]?.e && abierta(yo, n)) || null;
export { NIVELES, ORDEN, estrellasDe };
export const reloj = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
