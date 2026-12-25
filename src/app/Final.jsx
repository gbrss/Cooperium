import { useEffect, useState } from 'preact/hooks';
import { NIVELES, reloj } from './nucleo.js';
import { LOGROS, CASCOS } from '../../shared/logros.js';
import { TESOROS, CUIDA, mundoDe } from '../../shared/mundos.js';
import { PERSONAJES } from '../../shared/personajes.js';
import { Btn, Retrato } from './piezas.jsx';
import { Icono } from './iconos.jsx';
import { toca, musica } from '../juego/sonido.js';

export function Final({ m, yo, acciones, nota }) {
  const { r, premios, tuyo } = m, [n, pn] = useState(0), N = NIVELES[r.nivel], M = mundoDe(r.nivel), bien = r.gano && !r.libre, gente = r.gente.filter(g => g.on || g.id === yo);
  useEffect(() => { musica('menu'); const t = []; for (let i = 1; i <= r.estrellas; i++) t.push(setTimeout(() => { pn(i); toca('estrella', { n: i }); }, 500 + i * 420)); return () => t.forEach(clearTimeout); }, []);
  const metas = [[M.final[3], bien], [`${M.final[4]}: ${r.casco} %`, bien && r.casco >= CUIDA], [`Tiempo: ${reloj(r.seg)}`, bien && r.seg <= r.tope]];
  const gano = tuyo ? [...(tuyo.tesoro ? [{ k: 't', img: `/img/tesoros/${tuyo.tesoro}.webp`, a: TESOROS[tuyo.tesoro].n, b: M.guarda }] : []), ...tuyo.cascos.map(c => ({ k: c, img: `/img/cascos/${c}.webp`, a: `Casco ${CASCOS[c].n}`, b: 'Úsalo desde Personaje' })), ...tuyo.logros.map(l => ({ k: l, img: `/img/logros/${l}.webp`, a: LOGROS[l].n, b: LOGROS[l].t }))] : [];
  return <main class={`final ${bien || r.libre ? 'gana' : 'pierde'}`}><div class="tope"><p class="pildora">{r.libre ? N.titulo : `Misión ${N.n} · ${N.titulo}`}</p>
      <h1>{r.libre ? `${r.km.toLocaleString('es-CL')} ${M.unidad}` : bien ? M.final[0] : M.final[1]}</h1>
      {r.libre ? <p class="sub">{tuyo?.record ? '¡Récord nuevo!' : `En ${reloj(r.seg)}`}</p> : bien ? <div class="grandes" role="img" aria-label={`${r.estrellas} de 3 estrellas`}>{[1, 2, 3].map(i => <svg key={i} viewBox="0 0 24 24" class={i <= n ? 'si' : ''}><path d="M12 2.200l2.900 6.100 6.700.9-4.900 4.700 1.200 6.700L12 17.400l-5.900 3.200 1.200-6.700L2.400 9.200l6.700-.9z" /></svg>)}</div> : <p class="sub">{M.final[2]}</p>}
      {bien && <ul class="metas">{metas.map(([t, ok]) => <li key={t} class={ok ? 'si' : ''}><Icono n={ok ? 'check' : 'cerrar'} />{t}</li>)}</ul>}</div>
    <div class="podio">{gente.map((g, i) => <figure key={g.id} style={{ '--c': PERSONAJES[g.char].c, '--i': i }}><Retrato c={g.char} feliz={r.gano} /><figcaption><b>{premios?.[g.id]?.[0]}</b><span>{premios?.[g.id]?.[1]}</span><small>{g.nick}</small></figcaption></figure>)}</div>
    {gano.length > 0 && <div class={`ganados ${gano.length > 2 ? 'varios' : ''}`}>{gano.map((g, i) => <div key={g.k} style={{ '--i': i }}><img src={g.img} alt="" width="58" height="58" /><p><b>{g.a}</b><span>{g.b}</span></p></div>)}</div>}
    {nota && <p class="nota">{nota}</p>}<div class="pie">{acciones.map((a, i) => <Btn key={a.t} clase={`${i ? 'uva' : ''}`} son={i ? 'boton' : 'listo'} onClick={a.f}>{a.t}</Btn>)}</div></main>;
}
