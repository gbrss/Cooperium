import { useState } from 'preact/hooks';
import { NIVELES, abierta, reloj } from './nucleo.js';
import { LISTA_MUNDOS, mundoDe, antesDe, tiempoEstrella } from '../../shared/mundos.js';
import { Btn, Estrellas, Interruptor } from './piezas.jsx';
import { Icono } from './iconos.jsx';
import { toca } from '../juego/sonido.js';
/** Por dónde pasa el camino de cada mundo, en porcentaje. */
const RUTA = {
  nave: { p: [[24, 86], [66, 69], [28, 51], [70, 34], [38, 15]], d: 'M24 86C44 86 70 82 66 69S24 64 28 51 74 46 70 34 34 28 38 15', img: 'remolino' },
  cocina: { p: [[76, 86], [34, 70], [70, 52], [28, 35], [62, 16]], d: 'M76 86C56 86 30 84 34 70S74 66 70 52 24 48 28 35 58 30 62 16', img: 'tortuga' },
};

/** Ruta de un capítulo. modo: solo | coop. Sirve para jugar solo y para que quien creó la sala elija. */
export function Mapa({ yo, modo, inicial, suave, alSuave, alVolver, alElegir, alIntro, boton }) {
  const [n, pn] = useState(inicial || 'n1'), N = NIVELES[n], M = mundoDe(n), R = RUTA[M.id], av = yo?.avance?.[modo] || {}, ok = abierta(yo, n), m = av[n], primera = w => w.orden.find(k => !av[k]?.e && abierta(yo, k)) || w.orden[0];
  return <main class={`mapa ${M.id}`}><header><button type="button" class="redondo" aria-label="Volver" onClick={() => { toca('boton'); alVolver(); }}><Icono n="atras" /></button><div><h1>{M.lugar}</h1><p>Capítulo {M.cap} · {modo === 'solo' ? 'con Lata' : 'en equipo'}</p></div>
      <div class="otros-mundos" role="group" aria-label="Mundos">{LISTA_MUNDOS.map(w => <button key={w.id} type="button" aria-pressed={w.id === M.id} aria-label={w.n} onClick={() => { if (w.id === M.id) return; toca('elige', { n: w.cap * 2 }); pn(primera(w)); }}><img src={w.icono} alt="" /></button>)}</div></header>
    <div class="ruta" key={M.id}><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d={R.d} /></svg><img class="remo" src={`/img/escenas/${R.img}.webp`} alt="" />
      {M.orden.map((k, i) => { const a = abierta(yo, k), q = av[k]; return <button key={k} type="button" class={`parada ${k === n ? 'yo' : ''} ${a ? '' : 'cerrada'} ${q?.e ? 'hecha' : ''}`} style={{ left: R.p[i][0] + '%', top: R.p[i][1] + '%' }} aria-pressed={k === n} aria-label={`Misión ${NIVELES[k].n}: ${NIVELES[k].titulo}${a ? '' : ', cerrada'}`} onClick={() => { toca('elige', { n: NIVELES[k].n }); pn(k); }}><b>{a ? NIVELES[k].n : <Icono n="candado" />}</b>{q?.e ? <Estrellas n={q.e} t={16} /> : null}</button>; })}
    </div>
    <section class="mision"><div class="pestanas" role="tablist"><button type="button" role="tab" aria-selected={!N.libre} onClick={() => { toca('boton'); if (N.libre) pn(primera(M)); }}>Historia</button><button type="button" role="tab" aria-selected={!!N.libre} onClick={() => { toca('boton'); pn(M.libre); }}>{NIVELES[M.libre].titulo}</button></div>
      <h2>{N.n ? `${N.n}. ` : ''}{N.titulo}</h2><p>{ok ? N.lema : `Primero completa «${NIVELES[antesDe(n)].titulo}».`}</p>
      {N.libre ? <p class="metas"><span><Icono n="copa" />{m ? `Tu récord: ${m.m.toLocaleString('es-CL')} ${M.unidad}` : 'Sin récord todavía'}</span></p> : <ul class="metas"><li class={m?.e ? 'si' : ''}><Icono n="estrella" />{M.metas[0]}</li><li class={m?.e >= 2 ? 'si' : ''}><Icono n={M.id === 'nave' ? 'escudo' : 'cara'} />{M.metas[1]}</li><li class={m?.e >= 3 ? 'si' : ''}><Icono n="reloj" />En {reloj(tiempoEstrella(n))}</li>{alIntro && ok && <li class="oye"><button type="button" onClick={() => { toca('boton'); alIntro(n); }}><Icono n="repetir" />Oír la intro</button></li>}</ul>}
      <Interruptor on={suave} al={alSuave}>{M.suave}</Interruptor>
      <Btn clase="ancho" son="listo" disabled={!ok} onClick={() => alElegir(n)}>{boton || M.parte}</Btn></section></main>;
}
