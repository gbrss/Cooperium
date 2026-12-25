import { useEffect, useState } from 'preact/hooks';
import { E, usa, entrar, crear, avisa, pide, cambia, siguiente, NIVELES, lee, guarda, reloj } from './nucleo.js';
import { Bienvenida } from './Elegir.jsx';
import { Sala } from './Sala.jsx';
import { Solo } from './Solo.jsx';
import { Amigos } from './Amigos.jsx';
import { Perfil, Traje } from './Perfil.jsx';
import { Avisos, Btn, Ficha, Retrato, Estrellas } from './piezas.jsx';
import { Icono } from './iconos.jsx';
import { aCodigo, CODIGO } from '../../shared/palabras.js';
import { PERSONAJES } from '../../shared/personajes.js';
import { toca, musica, despierta } from '../juego/sonido.js';
import { Instalar } from './Instalar.jsx';
import { LISTA_MUNDOS, mundoDe } from '../../shared/mundos.js';
import { GUION } from '../historia/guion.js';

const deRuta = () => { const s = location.pathname.match(/^\/sala\/([^/]+)/), a = location.pathname.match(/^\/amigo\/([^/]+)/); return { sala: s ? aCodigo(decodeURIComponent(s[1])) : null, amigo: a ? a[1].toUpperCase().replace(/[^A-Z0-9]/g, '') : null }; };
const PESTANAS = [['jugar', 'jugar', 'Jugar'], ['traje', 'persona', 'Personaje'], ['perfil', 'copa', 'Progreso'], ['amigos', 'gente', 'Amigos']];

export default function App() {
  usa(); const [r, pr] = useState(deRuta), [v, pv] = useState(null), [tab, pt] = useState(() => PESTANAS.some(p => '#' + p[0] === location.hash) ? location.hash.slice(1) : 'jugar'), [info, pi] = useState(null), yo = E.yo;
  useEffect(() => {
    entrar(); despierta(); musica('menu'); const q = new URLSearchParams(location.search), g = q.get('google');
    if (g) avisa({ cancelado: 'No se entró con Google. Puedes intentarlo cuando quieras.', vencido: 'El intento venció. Prueba otra vez.', bloqueada: 'Esa cuenta está bloqueada.' }[g] || 'Google no respondió. Prueba otra vez.', { tipo: 'mal' });
    if (q.get('entro')) avisa('Tu avance quedó guardado en tu cuenta de Google'); if (q.get('nuevo')) { pt('perfil'); avisa('¡Bienvenido! Ponte un apodo.'); }
    if (q.get('solo')) pv({ q: 'solo', nivel: NIVELES[q.get('solo')] ? q.get('solo') : null }); if ([...q].length) history.replaceState(null, '', location.pathname);
    if (navigator.serviceWorker && import.meta.env.PROD) navigator.serviceWorker.register('/sw.js').catch(() => {});
    const pop = () => pr(deRuta()); addEventListener('popstate', pop); addEventListener('online', entrar); return () => { removeEventListener('popstate', pop); removeEventListener('online', entrar); };
  }, []);
  useEffect(() => { let on = true; pi(null); if (r.sala != null) { if (!CODIGO.test(r.sala)) pi({ existe: false }); else pide('/salas/' + r.sala).then(i => on && pi(i)).catch(() => {}); } return () => { on = false; }; }, [r.sala]);
  // sigue en línea y recibe invitaciones, también mientras espera en una sala
  useEffect(() => { if (!yo || yo.local) return; const late = () => document.visibilityState === 'visible' && pide('/latido', {}).then(d => { if (d.pedidos !== E.pedidos) cambia({ pedidos: d.pedidos }); for (const i of d.invitaciones) if (i.sala !== deRuta().sala) { toca('entra'); avisa(`${i.de} te invita a ${i.sala}`, { img: `/img/tok/${i.char}.webp`, dura: 15000, boton: { t: 'Unirme', f: () => ir(i.sala) } }); } }).catch(() => {}); late(); const t = setInterval(late, 20000); return () => clearInterval(t); }, [yo?.id]);
  useEffect(() => { if (r.amigo && yo && !yo.local && E.cargado) { pide('/amigos', { codigo: r.amigo }).then(x => avisa(x.estado === 'amigo' ? `¡${x.nick} y tú ya son amigos!` : `Solicitud enviada a ${x.nick}`)).catch(e => avisa(e.message, { tipo: 'mal' })); history.replaceState(null, '', '/jugar/#amigos'); pr({}); pt('amigos'); } }, [r.amigo, yo?.id, E.cargado]);
  const ir = c => { const k = aCodigo(c); if (!CODIGO.test(k)) return avisa('Revisa la palabra de la sala.', { tipo: 'mal' }); history.pushState(null, '', '/sala/' + k); pv(null); pr({ sala: k }); }, casa = () => { history.replaceState(null, '', '/jugar/'); pr({}); pv(null); pt('jugar'); musica('menu'); }, google = () => { location.href = '/api/google?volver=' + encodeURIComponent(location.pathname); };
  const abre = async (solo) => { if (solo) return pv({ q: 'solo' }); try { const { codigo } = await pide('/salas', { nivel: siguiente(yo, 'coop') || 'n1' }); ir(codigo); } catch (e) { avisa(e.sinRed ? 'Necesitas conexión para crear una sala.' : e.message, { tipo: 'mal' }); } };

  let pantalla;
  if (!E.cargado && !yo) pantalla = <main class="espera"><img src="/img/cafetera.webp" alt="" width="130" /><p>Cooperium</p></main>;
  else if (!yo) pantalla = <Bienvenida titulo={r.sala && info?.existe !== false ? <>Sala <b>{r.sala}</b></> : '¿Quién eres hoy?'} sub={info?.anfitrion ? `${info.anfitrion.nick} te espera` : info?.existe === false ? 'Esa sala ya se cerró' : null} google={E.google} alGoogle={google} alListo={(n, c) => crear(n, c)} />;
  else if (r.sala != null) pantalla = info?.existe === false ? <NoHay codigo={r.sala} casa={casa} /> : <Sala key={r.sala} codigo={r.sala} alSalir={casa} />;
  else if (v?.q === 'solo') pantalla = <Solo nivel={v.nivel} alSalir={() => pv(null)} />;
  else pantalla = <div class="casa"><nav aria-label="Secciones">{PESTANAS.map(([k, i, t]) => <button key={k} type="button" aria-current={tab === k ? 'page' : undefined} onClick={() => { toca('boton'); pt(k); history.replaceState(null, '', '#' + k); scrollTo(0, 0); }}><Icono n={i} /><span>{t}</span>{k === 'amigos' && E.pedidos > 0 && <i class="punto">{E.pedidos}</i>}</button>)}</nav>
    {tab === 'jugar' && <Inicio abre={abre} ir={ir} al={nivel => pv({ q: 'solo', nivel })} />}{tab === 'traje' && <Traje />}{tab === 'perfil' && <Perfil alGoogle={google} />}{tab === 'amigos' && <Amigos alUnirse={ir} />}</div>;
  return <>{pantalla}<Avisos /></>;
}
const NoHay = ({ codigo, casa }) => <main class="espera"><Retrato c="trigo" /><h1>Esa sala ya no está</h1><p>{codigo} se cerró o la palabra tiene un error.</p><Btn onClick={casa}>Ir al inicio</Btn></main>;

function Inicio({ abre, ir, al }) {
  const yo = E.yo, [c, pc] = useState(''), [en, pe] = useState([]), [top, pto] = useState(null), ns = siguiente(yo, 'solo'), n = ns || siguiente(yo, 'coop'), k = n || 'c5', N = NIVELES[k], M = mundoDe(k), antes = lee('sala', null);
  useEffect(() => { if (!yo.local) pide('/amigos').then(r => pe(r.amigos.filter(a => a.linea))).catch(() => {}); pide('/marcas').then(r => pto(r.tops || { nave: r.top })).catch(() => {}); }, []);
  return <section class="seccion inicio"><header class="saludo"><a href="/" aria-label="Portada de Cooperium"><img src="/img/logo.webp" alt="Cooperium" width="200" /></a><p class="pildora"><Icono n="estrella" />{yo.estrellas}</p></header>
    <article class="historia"><img src={`/img/escenas/${GUION[k].antes.at(-1).e}.webp`} alt="" /><div><small>{ns ? `Capítulo ${M.cap} · ${M.lugar}` : n ? `Capítulo ${M.cap} · Ahora en equipo` : 'Dos capítulos completos'}</small><h1>{N.n}. {N.titulo}</h1><p>{N.lema}</p></div><Retrato c={yo.char} feliz /></article>
    <div class="dos grandes"><Btn onClick={() => abre(1)}><span>Solo<small>con Lata, el robot</small></span></Btn><Btn clase="agua" onClick={() => abre(0)}><span>Con amigos<small>de 2 a 8, cada uno en lo suyo</small></span></Btn></div>
    <Instalar />
    {antes && <Btn clase="ancho uva chico" onClick={() => { guarda('sala', null); ir(antes); }}>Volver a la sala {antes}</Btn>}
    <form class="junto" onSubmit={e => { e.preventDefault(); toca('listo'); ir(c); }}><label><span class="sr">Palabra de la sala</span><input class="campo" value={c} onInput={e => pc(e.currentTarget.value.toUpperCase())} placeholder="Palabra de la sala" autocapitalize="characters" autocomplete="off" spellcheck={false} maxLength={13} /></label><button class="btn crema" disabled={aCodigo(c).length < 3}>Entrar</button></form>
    {en.length > 0 && <><h2>En línea</h2><ul class="lista">{en.map(a => <li key={a.id}><Ficha c={a.char} /><span><b>{a.nick}</b><small class="si">{a.sala ? `En la sala ${a.sala}` : 'En línea'}</small></span>{a.sala && <Btn clase="chico agua" onClick={() => ir(a.sala)}>Unirme</Btn>}</li>)}</ul></>}
    <h2>Mundos</h2><ul class="mundos">{LISTA_MUNDOS.map(m => { const e = m.orden.reduce((t, q) => t + Math.max(yo.avance.solo[q]?.e || 0, yo.avance.coop[q]?.e || 0), 0); return <li key={m.id} class="abre"><button type="button" onClick={() => { toca('boton'); al(m.orden.find(q => !yo.avance.solo[q]?.e) || m.orden[0]); }}><img src={`/img/mundos/${m.id}.webp`} alt="" loading="lazy" /><span><b>{m.n}</b><small><Icono n="estrella" />{e} de {m.orden.length * 3}</small></span></button></li>; })}</ul>
    <h2>Sin meta, hasta donde aguanten</h2>{LISTA_MUNDOS.map(m => { const r = yo.avance.solo[m.libre]; return <button key={m.id} type="button" class="tarjeta libre" onClick={() => { toca('boton'); al(m.libre); }}><img src={`/img/mundos/${m.id}.webp`} alt="" loading="lazy" /><span><h2>{NIVELES[m.libre].titulo}</h2><p>{r ? `Tu récord: ${r.m.toLocaleString('es-CL')} ${m.unidad}` : m.lema}</p></span><Icono n="sigue" /></button>; })}
    {LISTA_MUNDOS.map(m => top?.[m.id]?.length > 0 && <div key={m.id} class="marcas"><h2>{m.id === 'nave' ? 'Los que llegaron más lejos' : 'Los que sirvieron más platos'}</h2><ol class="lista top">{top[m.id].slice(0, 5).map((q, i) => <li key={i}><b>{i + 1}</b><span><b>{q.equipo}</b><small>{q.n === 1 ? 'con Lata' : `${q.n} en el equipo`}</small></span><b>{q.km.toLocaleString('es-CL')} {m.unidad}</b></li>)}</ol></div>)}
    <h2>Lo que viene</h2><ul class="mundos">{[['castillo', 'Defensa del castillo'], ['mar', 'Expedición submarina'], ['cumbre', 'Cordada de montaña']].map(([k, t]) => <li key={k}><img src={`/img/mundos/${k}.webp`} alt="" loading="lazy" /><span><b>{t}</b><small>En construcción</small></span></li>)}</ul></section>;
}
export { reloj, Estrellas, PERSONAJES };
