import { useEffect, useRef, useState } from 'preact/hooks';
import R from '../datos/retratos.json';
import { PERSONAJES } from '../../shared/personajes.js';
import { E, usa, cierra } from './nucleo.js';
import { Icono } from './iconos.jsx';
import { toca } from '../juego/sonido.js';

/** Personaje grande que respira y pestañea. */
export function Retrato({ c, feliz = false, clase = '', ...p }) {
  const r = R[c], pc = ([x, y, w, h]) => ({ left: `${x / r.w * 100}%`, top: `${y / r.h * 100}%`, width: `${w / r.w * 100}%`, height: `${h / r.h * 100}%` });
  return <span class={`retrato ${clase}`} style={{ aspectRatio: `${r.w} / ${r.h}` }} {...p}><img src={`/img/p/${c}.webp`} alt={PERSONAJES[c] ? `${PERSONAJES[c].n}, ${PERSONAJES[c].animal.toLowerCase()}` : 'Lata, robot ayudante'} width={r.w} height={r.h} draggable={false} />{r.ojos && <img class="ojos" src={`/img/p/${c}-ojos.webp`} alt="" style={{ ...pc(r.ojos), animationDelay: `${(c.length * 731) % 3000}ms` }} />}{r.feliz && <img class="feliz" src={`/img/p/${c}-feliz.webp`} alt="" style={{ ...pc(r.feliz), opacity: feliz ? 1 : 0 }} />}</span>;
}
export const Ficha = ({ c, t = 44, ...p }) => <img class="ficha" src={`/img/tok/${c}.webp`} alt="" width={t} height={t} draggable={false} {...p} />;
export const Estrellas = ({ n, de = 3, t = 22 }) => <span class="estrellas" role="img" aria-label={`${n} de ${de} estrellas`}>{Array.from({ length: de }, (_, i) => <svg key={i} viewBox="0 0 24 24" width={t} height={t} class={i < n ? 'si' : ''}><path d="M12 2.200l2.900 6.100 6.700.9-4.900 4.700 1.200 6.700L12 17.400l-5.900 3.200 1.200-6.700L2.400 9.200l6.700-.9z" /></svg>)}</span>;
export function Btn({ onClick, clase = '', son = 'boton', children, ...p }) { return <button type="button" class={`btn ${clase}`} onClick={e => { toca(son); onClick?.(e); }} {...p}>{children}</button>; }

/** Hoja que sube desde abajo (o ventana en pantallas anchas). Se cierra tocando afuera o con Escape. */
export function Hoja({ titulo, alCerrar, children, clase = '' }) {
  const ref = useRef(); useEffect(() => { const a = document.activeElement, k = e => e.key === 'Escape' && alCerrar(); addEventListener('keydown', k); ref.current?.focus(); return () => { removeEventListener('keydown', k); a?.focus?.(); }; }, []);
  return <div class="velo" onPointerDown={e => e.target === e.currentTarget && alCerrar()}><section class={`hoja ${clase}`} role="dialog" aria-modal="true" aria-label={titulo} tabIndex={-1} ref={ref}><header><h2>{titulo}</h2><button class="redondo" type="button" aria-label="Cerrar" onClick={() => { toca('boton'); alCerrar(); }}><Icono n="cerrar" /></button></header><div class="cuerpo">{children}</div></section></div>;
}
export function Avisos() { usa(); return <div class="avisos" role="status">{E.avisos.map(a => <div key={a.id} class={`aviso ${a.tipo}`}>{a.img && <img src={a.img} alt="" width="40" height="40" />}<span>{a.t}</span>{a.boton && <button type="button" onClick={() => { cierra(a.id); a.boton.f(); }}>{a.boton.t}</button>}<button type="button" class="x" aria-label="Cerrar aviso" onClick={() => cierra(a.id)}><Icono n="cerrar" /></button></div>)}</div>; }
export const Interruptor = ({ on, al, children }) => <button type="button" class="interruptor" role="switch" aria-checked={!!on} onClick={() => { toca('boton'); al(!on); }}><span>{children}</span><i /></button>;
/** Botón que pide un segundo toque antes de algo que no se puede deshacer. */
export function Seguro({ t, seguro = '¿Seguro? Toca otra vez', al, clase = 'rojo chico' }) { const [s, f] = useState(false); useEffect(() => { if (!s) return; const q = setTimeout(() => f(false), 3500); return () => clearTimeout(q); }, [s]); return <Btn clase={clase} onClick={() => s ? al() : f(true)}>{s ? seguro : t}</Btn>; }
export async function copia(t) { try { await navigator.clipboard.writeText(t); return true; } catch { const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); return ok; } }
export const porWhatsApp = t => window.open(`https://wa.me/?text=${encodeURIComponent(t)}`, '_blank', 'noopener');
