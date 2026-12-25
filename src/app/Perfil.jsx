import { useEffect, useState } from 'preact/hooks';
import { E, usa, avisa, pide, cambia, mejora, NIVELES, reloj, guarda } from './nucleo.js';
import { LOGROS, CASCOS, BROCHES, abreCasco, abreBroche } from '../../shared/logros.js';
import { TESOROS, LISTA_MUNDOS, ESTRELLAS, mundoDe } from '../../shared/mundos.js';
import { PERSONAJES } from '../../shared/personajes.js';
import { limpiarApodo } from '../../shared/apodo.js';
import { Btn, Ficha, Hoja, Estrellas, Seguro, Interruptor } from './piezas.jsx';
import { Vitrina, Habilidad, Fichas } from './Elegir.jsx';
import { Muneco } from './Muneco.jsx';
import { Icono } from './iconos.jsx';
import { hace } from './Amigos.jsx';
import { toca, musica, calla } from '../juego/sonido.js';
import { Instalar } from './Instalar.jsx';

/** Personaje, casco y broche. */
export function Traje() {
  usa(); const yo = E.yo, cambiaA = d => mejora(d).catch(e => avisa(e.message, { tipo: 'mal' }));
  return <section class="traje" style={{ '--deep': PERSONAJES[yo.char].deep }}><Vitrina c={yo.char} /><div class="panel"><Habilidad c={yo.char} /><Fichas c={yo.char} al={c => cambiaA({ char: c })} />
    <div class="probador"><Muneco char={yo.char} casco={yo.casco} broche={yo.broche} alto={210} /><div><h3>Casco</h3><div class="opciones cascos">{Object.entries(CASCOS).map(([k, c]) => { const a = abreCasco(k, yo.estrellas); return <button key={k} type="button" aria-pressed={yo.casco === k} disabled={!a} onClick={() => { toca('elige', { n: 3 }); cambiaA({ casco: k }); }}><img src={`/img/cascos/${k}.webp`} alt="" width="62" height="62" /><span>{c.n}</span>{!a && <small><Icono n="candado" />{c.pide}<Icono n="estrella" /></small>}</button>; })}</div>
      <h3>Broche</h3><div class="opciones broches">{Object.entries(BROCHES).map(([k, b]) => { const a = abreBroche(k, yo.logros); return <button key={k} type="button" aria-pressed={yo.broche === k} disabled={!a} title={a ? b.n : `Se gana con «${LOGROS[b.logro].n}»`} onClick={() => { toca('elige', { n: 5 }); cambiaA({ broche: k }); }}><i class={k} style={{ '--c': b.c[0] === 'arcoiris' ? '#fff' : b.c[0] }} /><span>{b.n}</span>{!a && <small>{LOGROS[b.logro].n}</small>}</button>; })}</div></div></div></div></section>;
}

const TOTALES = [['partidas', 'Partidas'], ['sacos', 'Sacos de café'], ['reparar', 'Fugas selladas'], ['rebotes', 'Piedras devueltas'], ['cables', 'Cables unidos'], ['platos', 'Platos servidos'], ['picar', 'Ingredientes picados'], ['gaviotas', 'Gaviotas espantadas'], ['levantar', 'Compañeros levantados']];
export function Perfil({ alGoogle }) {
  usa(); const yo = E.yo, [p, pp] = useState(null), [ver, pv] = useState(null), [ed, pe] = useState(false), [aj, pa] = useState(false), [nick, pn] = useState(yo.nick), quiere = Object.keys(LOGROS), frag = LISTA_MUNDOS.map(w => ['solo', 'coop'].some(m => yo.avance[m]?.[w.fragmento]?.e) ? 1 : 0), van = frag[0] + frag[1];
  useEffect(() => { if (!yo.local) pide('/partidas').then(r => pp(r.partidas)).catch(() => pp([])); }, []);
  const nuevo = async e => { e.preventDefault(); const n = limpiarApodo(nick); if (!n) return avisa('Ese apodo no sirve. Prueba con otro.', { tipo: 'mal' }); try { await mejora({ nick: n }); pe(false); } catch (x) { avisa(x.message, { tipo: 'mal' }); } };
  return <section class="seccion perfil"><div class="yo"><Ficha c={yo.char} t={76} /><div><h1>{yo.nick}<button type="button" class="redondo" aria-label="Cambiar apodo" onClick={() => { toca('boton'); pe(true); }}><Icono n="lapiz" /></button></h1><p>{PERSONAJES[yo.char].n} · {yo.stats?.minutos ? `${Math.round(yo.stats.minutos)} min jugando` : 'Tripulante nuevo'}</p></div><button type="button" class="redondo" aria-label="Ajustes" onClick={() => { toca('boton'); pa(true); }}><Icono n="ajustes" /></button></div>
    {!yo.google && !yo.local && <div class="tarjeta resguardo"><p><b>Guarda tu avance</b>{E.google ? 'Entra con Google y síguelo en cualquier equipo. Nadie más ve tu nombre ni tu correo.' : 'Por ahora vive en este navegador. Muy pronto podrás entrar con Google y seguir en cualquier equipo.'}</p>{E.google && <Btn clase="chico crema" onClick={alGoogle}><Icono n="persona" />Entrar con Google</Btn>}</div>}
    <div class="tarjeta avance"><img src={`/img/corazon-${['0', '01', '1', '11'][frag[0] * 2 + frag[1]]}.webp`} alt={van ? `Corazón con ${van} de 5 fragmentos` : 'Corazón de Cooperium, roto'} width="120" /><div><h2>{yo.estrellas} de {ESTRELLAS} estrellas</h2><p>{van ? `${van === 1 ? 'Un fragmento' : 'Dos fragmentos'} de cinco.` : 'El corazón espera su primer fragmento.'}</p></div>{LISTA_MUNDOS.map(w => <div key={w.id} class="tramos"><img src={w.icono} alt={w.lugar} />{w.orden.map(n => <span key={n} title={NIVELES[n].titulo}><small>{NIVELES[n].n}</small><Estrellas n={Math.max(yo.avance.solo[n]?.e || 0, yo.avance.coop[n]?.e || 0)} t={14} /></span>)}</div>)}</div>
    <dl class="totales">{TOTALES.map(([k, t]) => <div key={k}><dt>{t}</dt><dd>{(yo.stats?.[k] || 0).toLocaleString('es-CL')}</dd></div>)}</dl>
    {LISTA_MUNDOS.map(w => <div key={w.id}><h2>{w.id === 'nave' ? 'La red de Ola' : 'El cajón de Pomelo'}</h2><p class="nota">{w.id === 'nave' ? 'En cada misión se asoma un tesoro por unos segundos.' : 'También hay uno escondido en cada servicio.'}</p><ul class={`red ${w.id}`}>{w.tesoros.map(k => [k, TESOROS[k]]).map(([k, t]) => { const si = yo.tesoros.includes(k); return <li key={k} class={si ? '' : 'falta'}><button type="button" disabled={!si} onClick={() => { toca('boton'); pv({ img: `/img/tesoros/${k}.webp`, n: t.n, t: t.t }); }}><img src={`/img/tesoros/${k}.webp`} alt="" width="70" height="70" /><span>{si ? t.n : '¿?'}</span></button></li>; })}</ul></div>)}
    <h2>Logros <small>{yo.logros.length} de {quiere.length}</small></h2><ul class="logros">{quiere.map(k => { const L = LOGROS[k], si = yo.logros.includes(k), v = L.m ? Math.min(1, (yo.stats?.[L.m[0]] || 0) / L.m[1]) : 0; return <li key={k} class={si ? '' : 'falta'}><button type="button" onClick={() => { toca('boton'); pv({ img: `/img/logros/${k}.webp`, n: L.n, t: L.t, x: !si && L.m ? `${yo.stats?.[L.m[0]] || 0} de ${L.m[1]}` : si ? '¡Conseguido!' : null }); }}><img src={`/img/logros/${k}.webp`} alt="" width="72" height="72" loading="lazy" /><span>{L.n}</span>{!si && v > 0 && <i style={{ '--v': v }} />}</button></li>; })}</ul>
    {p?.length > 0 && <><h2>Últimas partidas</h2><ul class="lista partidas">{p.map(m => <li key={m.id}><Ficha c={m.char} t={40} /><span><b>{NIVELES[m.nivel]?.titulo}</b><small>{m.modo === 'solo' ? 'Con Lata' : m.equipo} · {hace(m.at).toLowerCase()}</small></span>{NIVELES[m.nivel]?.libre ? <b>{m.km.toLocaleString('es-CL')} {mundoDe(m.nivel).unidad}</b> : m.gano ? <Estrellas n={m.estrellas} t={16} /> : <small>{mundoDe(m.nivel).id === 'nave' ? 'No llegaron' : 'No alcanzó'}</small>}</li>)}</ul></>}
    {ver && <Hoja titulo={ver.n} alCerrar={() => pv(null)} clase="cosa"><img src={ver.img} alt="" width="150" height="150" /><p>{ver.t}</p>{ver.x && <p class="nota">{ver.x}</p>}</Hoja>}
    {ed && <Hoja titulo="Tu apodo" alCerrar={() => pe(false)}><form onSubmit={nuevo}><input class="campo" value={nick} onInput={e => pn(e.currentTarget.value)} maxLength={14} aria-label="Apodo" /><button class="btn ancho">Guardar</button></form></Hoja>}
    {aj && <Ajustes alCerrar={() => pa(false)} />}
  </section>;
}
export function Ajustes({ alCerrar }) {
  usa(); const yo = E.yo, limpia = () => { for (const k of ['yo', 'cola', 'sala']) guarda(k, null); location.href = '/'; };
  return <Hoja titulo="Ajustes" alCerrar={alCerrar}><Interruptor on={E.ajustes.musica} al={v => { cambia({ ajustes: { ...E.ajustes, musica: v ? 1 : 0 } }); musica('menu'); }}>Música</Interruptor><Interruptor on={E.ajustes.sonido} al={v => cambia({ ajustes: { ...E.ajustes, sonido: v ? 1 : 0 } })}>Sonidos</Interruptor>
    <Interruptor on={E.ajustes.voces} al={v => { cambia({ ajustes: { ...E.ajustes, voces: v ? 1 : 0 } }); if (!v) calla(); }}>Voces</Interruptor>
    <Instalar siempre />
    <p class="enlaces"><a class="enlace" href="/privacidad/">Privacidad</a><a class="enlace" href="/terminos/">Términos</a><a class="enlace" href="/privacidad/#escribenos">Escríbenos</a></p>
    {yo?.google && <Btn clase="ancho uva" onClick={() => pide('/salir', {}).finally(limpia)}><Icono n="salir" />Cerrar sesión</Btn>}
    {yo && !yo.local && <Seguro clase="ancho rojo" t="Borrar mi cuenta y mis datos" seguro="Se borra todo. Toca otra vez" al={() => pide('/borrar', { seguro: yo.codigo }).then(limpia).catch(e => avisa(e.message, { tipo: 'mal' }))} />}</Hoja>;
}
