import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { PERSONAJES, LISTA } from '../../shared/personajes.js';
import { limpiarApodo } from '../../shared/apodo.js';
import { Retrato, Ficha, Btn } from './piezas.jsx';
import { toca, habla } from '../juego/sonido.js';

/** Vitrina: el personaje en su hogar, con su nombre en grande. */
export function Vitrina({ c, arriba, feliz }) {
  const P = PERSONAJES[c], ref = useRef();
  useLayoutEffect(() => { const e = ref.current, m = () => { e.style.setProperty('--w1', e.clientWidth / 100 + 'px'); e.style.setProperty('--h1', e.clientHeight / 100 + 'px'); }, o = new ResizeObserver(m); m(); o.observe(e); return () => o.disconnect(); }, []);
  return <div class="vitrina" ref={ref} style={{ '--bg': P.bg, '--deep': P.deep }}><img class="hogar" key={'h' + c} src={`/img/hab/${c}.webp`} alt="" draggable={false} />{arriba}<h1 key={'n' + c}>{P.n}</h1><Retrato key={c} c={c} feliz={feliz} clase="salta" /></div>;
}
export const Habilidad = ({ c }) => { const P = PERSONAJES[c]; return <div class="quien" key={c}><h2>{P.a}</h2><p><strong style={{ color: P.bg }}>{P.hab}:</strong> {P.habT}</p></div>; };
/** Las 8 fichas. ocupados: { miga: { nick, listo } } */
export function Fichas({ c, al, ocupados = {}, fijo = false }) {
  return <div class="fichas" role="radiogroup" aria-label="Personaje">{LISTA.map(k => { const o = ocupados[k]; return <button key={k} type="button" role="radio" aria-checked={k === c} aria-label={PERSONAJES[k].n + (o ? `, lo tiene ${o.nick}` : '')} disabled={!!o || fijo} class={o ? 'ajena' : ''} onClick={() => { habla(k, PERSONAJES[k].cita, { canal: 'ficha' }); if (k !== c) { toca('elige', { n: LISTA.indexOf(k) }); al(k); } }}><Ficha c={k} t={74} />{o && <span class={o.listo ? 'listo' : ''}>{o.nick}</span>}</button>; })}</div>;
}
/** Primera vez: apodo y personaje. */
export function Bienvenida({ titulo, sub, alListo, inicial = 'miga', google, alGoogle }) {
  const [c, pc] = useState(inicial), [nick, pn] = useState(''), [mal, pm] = useState(''), [va, pv] = useState(false);
  const listo = async e => { e.preventDefault(); const n = limpiarApodo(nick); if (!n) { pm(nick.trim().length < 2 ? 'Escribe un apodo de 2 letras o más' : 'Ese apodo no sirve, prueba con otro'); return; } toca('listo'); pv(true); try { await alListo(n, c); } catch (x) { pm(x.message); pv(false); } };
  return <main class="elegir" style={{ '--deep': PERSONAJES[c].deep }}>
    <Vitrina c={c} arriba={<div class="barra"><p class="pildora">{titulo}</p>{sub && <p class="pildora clara">{sub}</p>}</div>} />
    <form class="panel" onSubmit={listo}><Habilidad c={c} /><Fichas c={c} al={pc} />
      <label class="apodo"><span class="sr">Tu apodo</span><input class="campo" value={nick} onInput={e => { pn(e.currentTarget.value); pm(''); }} placeholder="Escribe tu apodo" maxLength={14} autocomplete="nickname" autocapitalize="words" enterkeyhint="go" aria-invalid={!!mal} aria-describedby="mal" /></label>
      <p id="mal" class="mal" role="alert">{mal}</p>
      <button class="btn ancho" disabled={va}>{va ? 'Un momento...' : '¡A jugar!'}</button>
      {google && <button type="button" class="enlace" onClick={alGoogle}>Ya tengo cuenta: entrar con Google</button>}
    </form></main>;
}
