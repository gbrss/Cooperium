import { useState } from 'preact/hooks';
import { NIVELES, ORDEN, abierta, reloj } from './nucleo.js';
import { CASCO_ESTRELLA, tiempoEstrella } from '../../shared/nave/niveles.js';
import { Btn, Estrellas, Interruptor } from './piezas.jsx';
import { Icono } from './iconos.jsx';
import { toca } from '../juego/sonido.js';
const LUGAR = { n1: [24, 86], n2: [66, 69], n3: [28, 51], n4: [70, 34], n5: [38, 15] };

/** Ruta del capítulo. modo: solo | coop. Sirve para jugar solo y para que quien creó la sala elija. */
export function Mapa({ yo, modo, inicial, suave, alSuave, alVolver, alElegir, alIntro, boton = '¡Despegar!' }) {
  const [n, pn] = useState(inicial || 'n1'), N = NIVELES[n], av = yo?.avance?.[modo] || {}, ok = abierta(yo, n), m = av[n];
  return <main class="mapa"><header><button type="button" class="redondo" aria-label="Volver" onClick={() => { toca('boton'); alVolver(); }}><Icono n="atras" /></button><div><h1>La Cafetera</h1><p>Capítulo 1 · {modo === 'solo' ? 'con Lata' : 'en equipo'}</p></div></header>
    <div class="ruta"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M24 86C44 86 70 82 66 69S24 64 28 51 74 46 70 34 34 28 38 15" /></svg><img class="remo" src="/img/escenas/remolino.webp" alt="" />
      {ORDEN.map(k => { const a = abierta(yo, k), q = av[k]; return <button key={k} type="button" class={`parada ${k === n ? 'yo' : ''} ${a ? '' : 'cerrada'} ${q?.e ? 'hecha' : ''}`} style={{ left: LUGAR[k][0] + '%', top: LUGAR[k][1] + '%' }} aria-pressed={k === n} aria-label={`Misión ${NIVELES[k].n}: ${NIVELES[k].titulo}${a ? '' : ', cerrada'}`} onClick={() => { toca('elige', { n: NIVELES[k].n }); pn(k); }}><b>{a ? NIVELES[k].n : <Icono n="candado" />}</b>{q?.e ? <Estrellas n={q.e} t={16} /> : null}</button>; })}
    </div>
    <section class="mision"><div class="pestanas" role="tablist"><button type="button" role="tab" aria-selected={n !== 'libre'} onClick={() => { toca('boton'); pn(n === 'libre' ? inicial && inicial !== 'libre' ? inicial : 'n1' : n); }}>Historia</button><button type="button" role="tab" aria-selected={n === 'libre'} onClick={() => { toca('boton'); pn('libre'); }}>Viaje libre</button></div>
      <h2>{N.n ? `${N.n}. ` : ''}{N.titulo}</h2><p>{ok ? N.lema : `Primero completa «${NIVELES[ORDEN[ORDEN.indexOf(n) - 1]].titulo}».`}</p>
      {n === 'libre' ? <p class="metas"><span><Icono n="copa" />{m ? `Tu récord: ${m.m.toLocaleString('es-CL')} km` : 'Sin récord todavía'}</span></p> : <ul class="metas"><li class={m?.e ? 'si' : ''}><Icono n="estrella" />Llegar</li><li class={m?.e >= 2 ? 'si' : ''}><Icono n="escudo" />Casco sobre {CASCO_ESTRELLA} %</li><li class={m?.e >= 3 ? 'si' : ''}><Icono n="reloj" />En {reloj(tiempoEstrella(n))}</li>{alIntro && ok && <li class="oye"><button type="button" onClick={() => { toca('boton'); alIntro(n); }}><Icono n="repetir" />Oír la intro</button></li>}</ul>}
      <Interruptor on={suave} al={alSuave}>Modo tranquilo: menos fallas y más tiempo</Interruptor>
      <Btn clase="ancho" son="listo" disabled={!ok} onClick={() => alElegir(n)}>{boton}</Btn></section></main>;
}
