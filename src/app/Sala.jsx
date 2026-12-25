import { useEffect, useRef, useState } from 'preact/hooks';
import { E, usa, cambia, avisa, pide, NIVELES, lee, guarda } from './nucleo.js';
import { Red } from './red.js';
import { Vitrina, Habilidad, Fichas } from './Elegir.jsx';
import { Mapa } from './Mapa.jsx';
import { Relato } from './Relato.jsx';
import { Juego } from './Juego.jsx';
import { Final } from './Final.jsx';
import { Btn, Ficha, Hoja, Interruptor, copia, porWhatsApp, Seguro } from './piezas.jsx';
import { Icono } from './iconos.jsx';
import { PERSONAJES } from '../../shared/personajes.js';
import { GESTOS, gestosDe } from '../../shared/gestos.js';
import { toca, musica, habla } from '../juego/sonido.js';
import { precarga } from '../juego/precarga.js';
import { mundoDe } from '../../shared/mundos.js';

export const enlaceSala = c => `${location.origin}/sala/${c}`;
export const textoSala = c => `¡Te espero en Cooperium! Sala ${c}. Se juega en el navegador, sin instalar nada: ${enlaceSala(c)}`;

export function Invitar({ codigo, alCerrar, gente = [] }) {
  usa(); const [ok, po] = useState(false), [am, pa] = useState(null), [dados, pd] = useState([]); useEffect(() => { if (!E.yo?.local) pide('/amigos').then(r => pa(r.amigos.filter(a => a.estado === 'amigo'))).catch(() => pa([])); }, []);
  return <Hoja titulo="Invitar" alCerrar={alCerrar}><p class="palabra"><small>Tu palabra es</small><b>{codigo}</b></p>
    <Btn clase="ancho verde" onClick={() => porWhatsApp(textoSala(codigo))}><Icono n="mensaje" />Enviar por WhatsApp</Btn>
    <div class="dos"><Btn clase="uva" onClick={async () => { po(await copia(enlaceSala(codigo))); setTimeout(() => po(false), 2200); }}><Icono n={ok ? 'check' : 'copiar'} />{ok ? 'Copiado' : 'Copiar enlace'}</Btn>{navigator.share && <Btn clase="uva" onClick={() => navigator.share({ title: 'Cooperium', text: `Sala ${codigo}`, url: enlaceSala(codigo) }).catch(() => {})}><Icono n="compartir" />Compartir</Btn>}</div>
    {am?.length > 0 && <><h3>Tus amigos</h3><ul class="lista">{am.map(a => { const aqui = gente.some(g => g.nick === a.nick && g.char), d = dados.includes(a.id); return <li key={a.id}><Ficha c={a.char} /><span><b>{a.nick}</b><small class={a.linea ? 'si' : ''}>{a.linea ? 'En línea' : 'Desconectado'}</small></span><Btn clase="chico agua" disabled={d} onClick={() => pide('/amigos/invitar', { id: a.id, sala: codigo }).then(() => pd([...dados, a.id])).catch(e => avisa(e.message))}>{d ? 'Avisado' : 'Invitar'}</Btn></li>; })}</ul></>}</Hoja>;
}

export function Sala({ codigo, alSalir }) {
  usa(); const red = useRef(), [s, ps] = useState(null), [en, pe] = useState(true), [hoja, ph] = useState(null), [vista, pv] = useState('sala'), [ini, pi] = useState(null), [fin, pf] = useState(null), [visto, pvi] = useState(false), [quien, pq] = useState(null), [intro, pin] = useState(null), dicho = useRef({}), gente = useRef([]), mundo = useRef(), [, tic] = useState(0);
  useEffect(() => {
    const r = (red.current = new Red(codigo)); musica('menu'); history.replaceState(null, '', `/sala/${codigo}`); document.title = `Sala ${codigo} · Cooperium`; guarda('sala', codigo);
    r.al(m => {
      if (m.t === 'red') pe(m.on); if (m.t === 'fuera') { guarda('sala', null); avisa(m.texto, { tipo: 'mal' }); alSalir(); }
      if (m.t === 'sala') { gente.current = m.gente; ps(v => { if (v) for (const g of m.gente) if (!v.gente.some(o => o.id === g.id) && g.id !== m.yo) { toca('entra'); avisa(`${g.nick} entró a la sala`, { img: `/img/tok/${g.char}.webp` }); } return m; }); }
      if (m.t === 'escena' || m.t === 'inicio') cambia({ avisos: [] });
      if (m.t === 'escena') { ps(v => v && { ...v, fase: 'escena' }); pvi(false); pf(null); pv('escena'); } if (m.t === 'inicio') { ps(v => v && { ...v, fase: 'juego' }); pi(m); pf(null); pv('juego'); } if (m.t === 'cortada') { pi(null); pv('sala'); musica('menu'); avisa('Volvieron a la sala'); }
      if (m.t === 'gesto') { const quien = gente.current.find(g => g.id === m.id)?.char; if (quien) habla(quien, gestosDe(mundo.current)[m.g].t, { canal: 'g' + m.id }); dicho.current[m.id] = { t: gestosDe(mundo.current)[m.g].t, h: Date.now() }; tic(n => n + 1); setTimeout(() => tic(n => n + 1), 2300); }
    });
    return () => { r.cerrar(); document.title = 'Cooperium'; };
  }, []);
  const di = m => red.current.enviar(m), yo = s?.gente.find(g => g.id === s.yo), host = !!yo?.host, N = s && NIVELES[s.nivel], M = s && mundoDe(s.nivel); mundo.current = M?.id;
  useEffect(() => { if (s) precarga([...s.gente.map(g => g.char), ...(s.lata ? ['lata'] : [])], M.id); }, [M?.id, s?.gente.map(g => g.char).join(), s?.lata]);
  // si la partida terminó mientras estabas desconectado, vuelves a la sala
  useEffect(() => { if (s?.fase === 'lobby' && vista === 'juego' && !fin) { const t = setTimeout(() => { pi(null); pv('sala'); musica('menu'); }, 6000); return () => clearTimeout(t); } if (s?.fase === 'lobby' && vista === 'escena') pv('sala'); }, [s?.fase, vista, fin]);

  if (vista === 'juego' && ini) return <Juego key={ini.foto.t + '-' + ini.nivel + ini.en} canal={{ enviar: di, al: f => red.current.al(f) }} inicio={ini} anfitrion={host} alFin={m => { pf(m); pv('fin'); if (m.tuyo) refresca(); }} alSalir={() => host ? di({ t: 'abandonar' }) : salir()} />;
  if (vista === 'fin' && fin) { const sigue = () => { di({ t: 'listo', si: 1 }); const g = fin.r; pf(null); pv(g.gano && !g.libre && !lee('visto-' + g.nivel, 0) ? 'despues' : 'sala'); if (g.gano && !g.libre) { ultimo.current = g.nivel; guarda('visto-' + g.nivel, 1); } }; return <Final m={fin} yo={s?.yo} nota={fin.guardada === false ? 'No se pudo guardar esta partida.' : null} acciones={[{ t: fin.r.gano && !fin.r.libre ? 'Seguir' : 'Otra vez', f: sigue }]} />; }
  if (vista === 'despues') return <Relato nivel={ultimo.current} parte="despues" alTerminar={() => pv('sala')} />;
  if (vista === 'escena' && s) { const van = s.gente.filter(g => g.visto).length; return <><Relato nivel={s.nivel} alTerminar={() => { pvi(true); di({ t: 'visto' }); }} espera={visto ? `Esperando al resto (${van} de ${s.gente.length})` : null} />{visto && host && van < s.gente.length && <Btn clase="flota" onClick={() => di({ t: 'saltar' })}>Empezar ya</Btn>}</>; }
  if (!s || !yo) return <main class="espera"><img src="/img/cafetera.webp" alt="" width="130" /><p>{en ? `Entrando a ${codigo}...` : 'Buscando señal...'}</p><Btn clase="uva chico" onClick={() => salir()}>Volver</Btn></main>;
  function salir() { guarda('sala', null); red.current.cerrar(); alSalir(); }
  function refresca() { pide('/yo').then(r => cambia({ yo: r.yo })).catch(() => {}); }
  if (vista === 'intro') return <Relato nivel={intro} alTerminar={() => pv('mapa')} />;
  if (vista === 'mapa') return <Mapa yo={E.yo} modo="coop" inicial={intro || s.nivel} suave={s.suave} alSuave={v => di({ t: 'ajuste', suave: v ? 1 : 0 })} alVolver={() => { pin(null); pv('sala'); }} alIntro={n => { pin(n); pv('intro'); }} boton="Elegir esta" alElegir={n => { di({ t: 'nivel', nivel: n }); pin(null); pv('sala'); }} />;

  const otros = s.gente.filter(g => g.id !== s.yo), listos = s.gente.filter(g => g.listo || g.host).length, todos = otros.every(g => g.listo), ocupados = Object.fromEntries(otros.map(g => [g.char, { nick: g.nick, listo: g.listo }])), dijo = id => dicho.current[id] && Date.now() - dicho.current[id].h < 2200 ? dicho.current[id].t : null;
  return <main class="elegir sala" style={{ '--deep': PERSONAJES[yo.char].deep }}>
    <Vitrina c={yo.char} feliz={!!yo.listo} arriba={<div class="barra"><button type="button" class="redondo" aria-label="Salir de la sala" onClick={() => { toca('boton'); ph('salir'); }}><Icono n="atras" /></button><button type="button" class="pildora" onClick={() => { toca('boton'); ph('invitar'); }}>Sala <b>{s.codigo}</b><Icono n="compartir" /></button><p class="pildora clara">{s.gente.length > 1 ? `${listos} de ${s.gente.length} listos` : 'Falta gente'}</p></div>} />
    <section class="panel"><Habilidad c={yo.char} />
      <Fichas c={yo.char} fijo={!!yo.listo && !host} ocupados={ocupados} al={c => { di({ t: 'char', char: c }); if (!E.yo.local) cambia({ yo: { ...E.yo, char: c } }); }} />
      <div class="equipo">{s.gente.map(g => <button type="button" key={g.id} class={g.listo || g.host ? 'listo' : ''} onClick={() => { toca('boton'); pq(g.id); }} aria-label={`${g.nick}${g.host ? ', anfitrión' : g.listo ? ', listo' : ''}`}><Ficha c={g.char} t={34} /><span>{g.id === s.yo ? 'Tú' : g.nick}</span>{g.host ? <Icono n="corona" /> : g.listo ? <Icono n="check" /> : null}{dijo(g.id) && <em>{dijo(g.id)}</em>}</button>)}{s.gente.length < 8 && <button type="button" class="suma" onClick={() => { toca('boton'); ph('invitar'); }}><Icono n="personaMas" /><span>Invitar</span></button>}</div>
      <button type="button" class="elegida" disabled={!host} onClick={() => { toca('boton'); pv('mapa'); }}><img src={M.icono} alt="" /><span><small>{N.n ? `${M.lugar} · Misión ${N.n}` : 'Sin meta, hasta donde aguanten'}{s.suave ? ' · tranquilo' : ''}</small><b>{N.titulo}</b></span>{host && <Icono n="sigue" />}</button>
      {host && s.gente.length < 4 && <Interruptor on={s.lata} al={v => di({ t: 'ajuste', lata: v ? 1 : 0 })}>Sumar a Lata, el robot</Interruptor>}
      {host ? <Btn clase="ancho" son="listo" disabled={!todos} onClick={() => di({ t: 'empezar' })}>{!todos ? `Falta ${otros.filter(g => !g.listo).map(g => g.nick).slice(0, 2).join(' y ')}` : s.gente.length < 2 ? (s.lata ? `${M.verbo} con Lata` : `${M.verbo} solo`) : M.parte}</Btn>
        : <Btn clase={`ancho ${yo.listo ? 'agua' : ''}`} son="listo" onClick={() => di({ t: 'listo', si: yo.listo ? 0 : 1 })}>{yo.listo ? 'Listo. Toca para cambiar' : '¡Estoy listo!'}</Btn>}
      {!host && yo.listo ? <p class="nota">{s.gente.find(g => g.host)?.nick} elige la misión y da la partida.</p> : null}</section>
    {!en && <p class="cortada">Volviendo a conectar...</p>}
    {hoja === 'invitar' && <Invitar codigo={s.codigo} gente={s.gente} alCerrar={() => ph(null)} />}
    {hoja === 'salir' && <Hoja titulo="¿Salir de la sala?" alCerrar={() => ph(null)}><p>Puedes volver con la palabra <b>{s.codigo}</b>.</p><Btn clase="ancho rojo" onClick={salir}>Salir</Btn><Btn clase="ancho uva" onClick={() => ph(null)}>Quedarme</Btn></Hoja>}
    {quien && <Persona g={s.gente.find(g => g.id === quien)} yo={s.yo} host={host} di={di} frases={gestosDe(M.id)} alCerrar={() => pq(null)} />}
  </main>;
}
const ultimo = { current: 'n1' };
function Persona({ g, yo, host, di, frases = GESTOS, alCerrar }) {
  if (!g) return null; const mio = g.id === yo, P = PERSONAJES[g.char];
  return <Hoja titulo={mio ? 'Di algo' : g.nick} alCerrar={alCerrar}>{mio ? <div class="frases">{frases.map((q, i) => <button key={i} type="button" onClick={() => { if (!E.ajustes.voces) toca('gesto'); di({ t: 'gesto', g: i }); alCerrar(); }}>{q.t}</button>)}</div> : <><p class="fila"><Ficha c={g.char} t={56} /><span>Juega con <b>{P.n}</b> y lleva {g.estrellas} {g.estrellas === 1 ? 'estrella' : 'estrellas'}.</span></p>
    <Btn clase="ancho agua" onClick={() => pide('/amigos', { codigo: g.code }).then(r => { avisa(r.estado === 'amigo' ? `${g.nick} ya es tu amigo` : `Solicitud enviada a ${g.nick}`); alCerrar(); }).catch(e => avisa(e.message, { tipo: 'mal' }))}><Icono n="personaMas" />Agregar a amigos</Btn>
    {host && <><Btn clase="ancho uva" onClick={() => { di({ t: 'mando', id: g.id }); alCerrar(); }}><Icono n="corona" />Pasarle el mando</Btn><Seguro clase="ancho rojo" t="Sacar de la sala" al={() => { di({ t: 'sacar', id: g.id }); alCerrar(); }} /></>}</>}</Hoja>;
}
