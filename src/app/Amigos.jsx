import { useEffect, useState } from 'preact/hooks';
import { E, usa, avisa, pide, cambia } from './nucleo.js';
import { Btn, Ficha, copia, porWhatsApp, Seguro, Hoja } from './piezas.jsx';
import { Icono } from './iconos.jsx';
import { toca } from '../juego/sonido.js';
const codigo = c => `${c.slice(0, 3)}-${c.slice(3)}`, enlace = c => `${location.origin}/amigo/${c}`;
export function Amigos({ alUnirse }) {
  usa(); const [l, pl] = useState(null), [c, pc] = useState(''), [ok, po] = useState(false), [ver, pv] = useState(null), yo = E.yo;
  const trae = () => pide('/amigos').then(r => { pl(r.amigos); cambia({ pedidos: r.amigos.filter(a => a.estado === 'pide').length }); }).catch(() => pl(l || [])); useEffect(() => { if (yo.local) return; trae(); const t = setInterval(trae, 20000); return () => clearInterval(t); }, []);
  if (yo.local) return <section class="seccion"><h1>Amigos</h1><p class="nota">Necesitas conexión para agregar amigos.</p></section>;
  const pedir = async e => { e.preventDefault(); try { const r = await pide('/amigos', { codigo: c }); toca('listo'); avisa(r.estado === 'amigo' ? `¡${r.nick} y tú ya son amigos!` : `Solicitud enviada a ${r.nick}`); pc(''); trae(); } catch (x) { avisa(x.message, { tipo: 'mal' }); } };
  const resp = (a, si) => pide('/amigos/responder', { id: a.id, si }).then(() => { if (si) { toca('listo'); avisa(`¡${a.nick} y tú ya son amigos!`); } trae(); }), pide_ = l?.filter(a => a.estado === 'pide') || [], son = l?.filter(a => a.estado === 'amigo') || [], env = l?.filter(a => a.estado === 'enviado') || [];
  return <section class="seccion"><h1>Amigos</h1>
    <div class="tarjeta micodigo"><p>Tu código de amigo</p><b>{codigo(yo.codigo)}</b><div class="dos"><Btn clase="chico verde" onClick={() => porWhatsApp(`Agrégame en Cooperium y jugamos juntos: ${enlace(yo.codigo)}`)}><Icono n="mensaje" />WhatsApp</Btn><Btn clase="chico uva" onClick={async () => { po(await copia(enlace(yo.codigo))); setTimeout(() => po(false), 2000); }}><Icono n={ok ? 'check' : 'copiar'} />{ok ? 'Copiado' : 'Copiar enlace'}</Btn></div></div>
    <form class="junto" onSubmit={pedir}><label><span class="sr">Código de un amigo</span><input class="campo" value={c} onInput={e => pc(e.currentTarget.value.toUpperCase())} placeholder="Código de tu amigo" maxLength={8} autocapitalize="characters" autocomplete="off" spellcheck={false} /></label><button class="btn agua" disabled={c.replace(/[^A-Z0-9]/g, '').length !== 6}>Agregar</button></form>
    {pide_.length > 0 && <><h2>Quieren agregarte</h2><ul class="lista">{pide_.map(a => <li key={a.id}><Ficha c={a.char} /><span><b>{a.nick}</b></span><Btn clase="chico verde" onClick={() => resp(a, 1)}>Aceptar</Btn><button type="button" class="redondo" aria-label={`Rechazar a ${a.nick}`} onClick={() => resp(a, 0)}><Icono n="cerrar" /></button></li>)}</ul></>}
    {l && !son.length && !pide_.length && <p class="vacio"><Ficha c="trigo" t={64} />Aún no tienes amigos aquí. Comparte tu código y los verás cuando estén en línea.</p>}
    {son.length > 0 && <ul class="lista">{son.map(a => <li key={a.id}><button type="button" class="tapa" onClick={() => { toca('boton'); pv(a); }}><Ficha c={a.char} /><span><b>{a.nick}</b><small class={a.linea ? 'si' : ''}>{a.sala ? `En la sala ${a.sala}` : a.linea ? 'En línea' : hace(a.visto)}</small></span></button>{a.sala && <Btn clase="chico agua" onClick={() => alUnirse(a.sala)}>Unirme</Btn>}</li>)}</ul>}
    {env.length > 0 && <><h2>Esperando respuesta</h2><ul class="lista">{env.map(a => <li key={a.id}><Ficha c={a.char} /><span><b>{a.nick}</b></span><Btn clase="chico uva" onClick={() => pide('/amigos/quitar', { id: a.id }).then(trae)}>Cancelar</Btn></li>)}</ul></>}
    {ver && <Hoja titulo={ver.nick} alCerrar={() => pv(null)}><p class="fila"><Ficha c={ver.char} t={56} /><span>{ver.linea ? 'Está en línea ahora.' : hace(ver.visto) + '.'}</span></p>{ver.sala && <Btn clase="ancho agua" onClick={() => alUnirse(ver.sala)}>Unirme a {ver.sala}</Btn>}<Seguro clase="ancho rojo" t="Quitar de mis amigos" al={() => pide('/amigos/quitar', { id: ver.id }).then(() => { pv(null); trae(); })} /></Hoja>}
  </section>;
}
export function hace(t) { const m = Math.round((Date.now() - t) / 60000); return m < 60 ? `Hace ${Math.max(1, m)} min` : m < 1440 ? `Hace ${Math.round(m / 60)} h` : m < 43200 ? `Hace ${Math.round(m / 1440)} ${Math.round(m / 1440) === 1 ? 'día' : 'días'}` : 'Hace más de un mes'; }
