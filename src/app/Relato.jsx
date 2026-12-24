import { useEffect, useState } from 'preact/hooks';
import { GUION } from '../historia/guion.js';
import { PERSONAJES } from '../../shared/personajes.js';
import { Retrato, Btn } from './piezas.jsx';
import { Icono } from './iconos.jsx';
import { E, cambia, usa } from './nucleo.js';
import { toca, habla, calla, preparaVoces } from '../juego/sonido.js';
/** Una escena de la historia: lámina grande y quien habla asomado abajo. Se avanza tocando y se puede volver a oír desde el principio. */
export function Relato({ nivel, parte = 'antes', solo = false, alTerminar, espera = null }) {
  const cuadros = (GUION[nivel]?.[parte] || []).flatMap(c => c.l.filter(l => !l.solo || solo).map(l => ({ e: c.e, ...l }))), [i, pi] = useState(0), [fin, pf] = useState(!cuadros.length), [vez, pz] = useState(0), l = cuadros[Math.min(i, cuadros.length - 1)];
  usa(); const voces = E.ajustes.voces;
  useEffect(() => { preparaVoces(cuadros.map(c => [c.q || 'cuento', c.t])); return () => calla('relato'); }, []);
  useEffect(() => { if (l) habla(l.q || 'cuento', l.t); }, [i, voces, vez]);
  const sigue = () => { if (fin) return; toca('pagina'); if (i + 1 < cuadros.length) pi(i + 1); else { pf(true); alTerminar(); } };
  const repite = () => { toca('pagina'); calla('relato'); pf(false); pi(0); pz(vez + 1); };
  useEffect(() => { if (!cuadros.length) alTerminar(); for (const e of new Set(cuadros.map(c => c.e))) new Image().src = `/img/escenas/${e}.webp`; const k = e => { if (e.code !== 'ArrowRight' && e.target.closest?.('button')) return; if (['Space', 'Enter', 'ArrowRight'].includes(e.code)) { e.preventDefault(); sigue(); } }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [i, fin]);
  if (!l) return null; const P = PERSONAJES[l.q];
  return <main class="relato" onClick={sigue}><div class="fondo" style={{ backgroundImage: `url(/img/escenas/${l.e}.webp)` }} aria-hidden="true" /><img key={l.e} class="lamina" src={`/img/escenas/${l.e}.webp`} alt="" />
    <div class="mandos-relato"><button type="button" class="callar" aria-label="Voces" aria-pressed={!!voces} onClick={e => { e.stopPropagation(); toca('boton'); if (voces) calla(); cambia({ ajustes: { ...E.ajustes, voces: voces ? 0 : 1 } }); }}><Icono n={voces ? 'sonido' : 'mudo'} /></button>
      <button type="button" class="repite" onClick={e => { e.stopPropagation(); e.currentTarget.blur(); repite(); }}><Icono n="repetir" />Repetir</button></div>
    {!fin && <button type="button" class="saltar" onClick={e => { e.stopPropagation(); toca('boton'); calla('relato'); if (!fin) { pf(true); alTerminar(); } }}>Saltar</button>}
    <div class={`dicho ${l.q ? '' : 'cuento'}`} key={`${vez}-${i}`} style={P ? { '--c': P.c, '--bg': P.bg, '--deep': P.deep } : { '--c': '#8b90ad', '--bg': '#fff8ec', '--deep': '#2b1836' }}>{l.q && <Retrato c={l.q} clase="asoma" />}<div class="globo">{l.q && <b>{P ? P.n : 'Lata'}</b>}<p aria-live="polite">{l.t}</p>{fin && espera ? <small>{espera}</small> : <i aria-hidden="true" />}</div></div></main>;
}
export { Btn };
