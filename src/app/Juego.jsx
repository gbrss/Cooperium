import { useEffect, useRef, useState } from 'preact/hooks';
import { Partida } from '../juego/nave/Partida.js';
import { PartidaCocina } from '../juego/cocina/Partida.js';
import { Control } from '../juego/control.js';
import { NIVELES, reloj, E, cambia } from './nucleo.js';
import { gestosDe } from '../../shared/gestos.js';
import { mundoDe } from '../../shared/mundos.js';
import { RECETAS } from '../../shared/cocina/recetas.js';
import { Ficha, Hoja, Btn, Interruptor } from './piezas.jsx';
import { Icono } from './iconos.jsx';
import { toca, musica, tension, ambiente, habla, calla } from '../juego/sonido.js';

const VERBO = { reparar: 'Reparar', parchar: 'Parchar', apagar: 'Apagar', conectar: 'Conectar', levantar: 'Levantar', enlazar: 'Enlazar', picar: 'Picar', lavar: 'Lavar' };
/**
 * La partida en pantalla completa. canal: conexión con la sala o partida local.
 * El tablero se actualiza a mano, sin volver a pintar el componente: así no le roba tiempo al dibujo.
 */
export function Juego({ canal, inicio, anfitrion, alFin, alSalir }) {
  const lienzo = useRef(), zona = useRef(), base = useRef(), perilla = useRef(), boton = useRef(), habil = useRef(), h = useRef({}), P = useRef(), [cuenta, pc] = useState(null), [cartel, pcar] = useState(null), [tip, ptip] = useState(null), [menu, pm] = useState(false), [gestos, pg] = useState(false), [red, pr] = useState(true), [listo, pl] = useState(false);
  const N = NIVELES[inicio.nivel], M = mundoDe(inicio.nivel), cocina = M.id === 'cocina', GESTOS = gestosDe(M.id), yo = inicio.gente.find(g => g.id === inicio.yo), hayLata = inicio.gente.some(g => g.char === 'lata'), solo = !!canal.local, pon = k => el => { h.current[k] = el; };

  useEffect(() => {
    const H = h.current; let tc, vivo = true, bloqueo;
    // comandas colgadas: el plato, lo que lleva y cuánto le queda
    const pedidos = l => { for (let i = 0; i < 5; i++) { const el = H['c' + i], o = l[i]; if (!o) { if (!el.hidden) { el.hidden = true; el.dataset.id = ''; } continue; } if (el.dataset.id !== String(o.id)) { el.dataset.id = o.id; el.hidden = false; const [p, a, b] = el.querySelectorAll('img'), de = RECETAS[o.r].de; p.src = `/img/platos/${o.r}.webp`; a.src = `/img/platos/${de[0]}.webp`; b.src = `/img/platos/${de[1]}.webp`; el.title = RECETAS[o.r].n; el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; } const u = o.t / o.T; el.dataset.u = o.t < 16000 ? 'mal' : u < .5 ? 'ojo' : ''; el.lastChild.firstChild.style.transform = `scaleX(${u})`; } };
    const hud = d => {
      if (!H.avance) return; const a = cocina ? (d.libre ? d.servidos % 10 * 10 : d.avance / 10) : d.libre ? (d.avance % 1000) / 10 : d.avance / 10; H.avance.style.width = a + '%'; H.nave.style.left = a + '%'; H.reloj.textContent = cocina ? (d.libre ? `${d.servidos}` : `${d.servidos}/${d.meta_}`) : d.libre ? `${d.avance.toLocaleString('es-CL')} km` : reloj(d.seg);
      H.casco.style.transform = `scaleX(${d.casco / 100})`; H.cascoN.textContent = Math.ceil(d.casco); H.cajaC.dataset.mal = d.casco < 32 ? '1' : ''; if (cocina) { H.tiempo.textContent = reloj(d.seg); pedidos(d.pedidos); } else { H.presion.style.transform = `scaleX(${d.presion / 100})`; H.presionN.textContent = d.presion; H.cajaP.dataset.mal = d.presion < 25 ? '1' : ''; }
      if (d.enlace) H.avance.style.width = d.enlaceP * 100 + '%';
      H.combo.textContent = d.combo > 1 ? `x${d.combo}` : ''; H.combo.style.setProperty('--r', Math.min(1, d.comboT / 9000));
      const o = d.meta, t = d.caido ? '...' : d.hace ? VERBO[d.hace] : o?.v || 'Acción'; if (H.verbo.textContent !== t) H.verbo.textContent = t; boton.current.dataset.lista = o && !d.caido && o.hacer !== 'dejar' ? '1' : ''; boton.current.dataset.trabaja = d.hace ? '1' : '';
      if (habil.current) { habil.current.style.setProperty('--e', d.enfria / 2650); if (H.bolsa) H.bolsa.dataset.cosa = d.bolsa || ''; }
      for (const p of d.gente) { const e = H['g' + p.id]; if (e) e.dataset.s = p.caido ? 'cae' : p.hace || p.puesto ? 'ocupa' : ''; }
      tension(d.casco < 32 || d.enlace || inicio.nivel === 'n5' || inicio.nivel === 'c5' ? 1 : 0);
    };
    const p = (P.current = new (cocina ? PartidaCocina : Partida)({ lienzo: lienzo.current, canal, son: Object.assign((n, o) => toca(n, o), { ambiente, voz: habla }), avisa: { hud, tip: t => vivo && ptip(t), fin: m => vivo && alFin(m), listo: ms => { if (!vivo) return; pl(true); const go = q => { if (!vivo) return; if (q > 0) { pc(q); toca('cuenta', { n: q }); tc = setTimeout(() => go(q - 1), 1000); } else { pc('¡Ya!'); toca('ya'); tc = setTimeout(() => pc(null), 700); } }; const s = Math.min(3, Math.floor(ms / 1000)); tc = setTimeout(() => go(s), Math.max(0, ms - s * 1000)); }, cartel: (a, b, q) => { if (!vivo) return; const id = Date.now(); pcar({ a, b, q, id }); setTimeout(() => vivo && pcar(c => c?.id === id ? null : c), 2300); } } }));
    const mide = () => { const v = innerHeight > innerWidth, cs = getComputedStyle(document.documentElement), sa = parseFloat(cs.getPropertyValue('--sab')) || 0; p.E.margen = v ? { arriba: cocina ? 172 : 104, abajo: Math.min(210, innerHeight * .25) + sa, lados: 0 } : { arriba: innerHeight > 620 ? 78 : 58, abajo: innerHeight > 620 ? 26 : 4, lados: 0 }; if (p.E.capas) p.E.medir(); };
    mide(); const ro = new ResizeObserver(mide); ro.observe(lienzo.current);
    p.empezar(inicio).then(() => { mide(); }); const quita = canal.al?.(m => { if (m.t === 'red') { pr(m.on); return; } p.recibir(m); }); if (solo) canal.oye = m => p.recibir(m);
    p.control = new Control({ zona: zona.current, base: base.current, perilla: perilla.current, boton: boton.current, habilidad: habil.current, al: { accion: on => p.accion(on), habilidad: () => p.habilidad(), gesto: n => p.gesto(n), lata: () => hayLata && p.lata('ven'), toque: (x, y) => p.toque(x, y), menu: () => pm(v => !v) } });
    musica(M.id);
    const oculto = () => { if (document.hidden && solo && !p.fin) pm(true); if (!document.hidden) bloquea(); }, bloquea = () => navigator.wakeLock?.request('screen').then(w => (bloqueo = w)).catch(() => {}); bloquea(); document.addEventListener('visibilitychange', oculto);
    window.__partida = p;
    return () => { vivo = false; clearTimeout(tc); quita?.(); ro.disconnect(); p.cerrar(); document.removeEventListener('visibilitychange', oculto); bloqueo?.release?.().catch(() => {}); tension(0); ambiente(); };
  }, []);
  useEffect(() => { P.current?.pausa(menu && solo); }, [menu]);

  return <main class={`juego ${M.id}`} onContextMenu={e => e.preventDefault()}>
    <canvas ref={lienzo} onPointerUp={e => P.current?.toque(e.clientX, e.clientY)} />
    {!listo && <div class="carga"><img src={M.icono} alt="" width="120" /><p>{M.carga}</p></div>}
    <div class="hud">
      <div class="tripu">{inicio.gente.filter(g => g.id !== inicio.yo).map(g => <span key={g.id} ref={pon('g' + g.id)} title={g.nick}><Ficha c={g.char} /><i /></span>)}</div>
      <div class="tablero"><div class="via"><div ref={pon('avance')} /><img ref={pon('nave')} src={M.icono} alt="" /></div><b ref={pon('reloj')}>{cocina ? '0' : N.libre ? '0 km' : '0:00'}</b></div>
      <div class="medidores"><div ref={pon('cajaC')} class="medidor casco"><Icono n={cocina ? 'cara' : 'escudo'} /><span><i ref={pon('casco')} /></span><b ref={pon('cascoN')}>100</b><span class="sr">{cocina ? 'paciencia' : 'casco'}</span></div>{cocina ? <div class="medidor tiempo"><Icono n="reloj" /><b ref={pon('tiempo')}>0:00</b></div> : <div ref={pon('cajaP')} class="medidor presion"><Icono n="vapor" /><span><i ref={pon('presion')} /></span><b ref={pon('presionN')}>62</b><span class="sr">presión</span></div>}</div>
      {cocina && <div class="comandas" aria-label="Pedidos">{[0, 1, 2, 3, 4].map(i => <div key={i} ref={pon('c' + i)} hidden><img alt="" /><span><img alt="" /><img alt="" /></span><i><b /></i></div>)}</div>}
      <button type="button" class="redondo pausa" aria-label="Pausa y ajustes" onClick={() => { toca('boton'); pm(true); }}><Icono n="pausa" /></button>
      <b class="combo" ref={pon('combo')} aria-live="off" />
    </div>
    {cartel && <div class={`cartel ${cartel.q}`} key={cartel.id} role="status"><b>{cartel.a}</b><span>{cartel.b}</span></div>}
    {cuenta && <div class="cuenta" key={cuenta} aria-hidden="true">{cuenta}</div>}
    {tip && !menu && !cartel && !cuenta && <p class="tip" key={tip} role="status">{tip}</p>}
    {!red && <p class="cortada">Volviendo a conectar...</p>}
    <div class="zona" ref={zona}><div class="palanca" ref={base}><i ref={perilla} /></div></div>
    <div class="mandos">
      <button type="button" class="redondo dice" aria-label="Decir algo al equipo" aria-expanded={gestos} onClick={() => { toca('boton'); pg(!gestos); }}><Icono n="cara" /></button>
      {yo.char === 'miga' && <button type="button" class="habil" ref={habil} aria-label="Embestida" style={{ '--c': '#f07f35', '--k': '#a4481c' }}><Icono n="rayo" /></button>}
      {yo.char === 'boldo' && <button type="button" class="habil" ref={habil} aria-label="Bolsillo" style={{ '--c': '#67bf47', '--k': '#2b7a3c' }}><span class="bolsa" ref={pon('bolsa')} /></button>}
      <button type="button" class="accion" ref={boton}><span ref={pon('verbo')}>Acción</span></button>
    </div>
    {gestos && <div class="gestos">{GESTOS.map((g, i) => <button key={i} type="button" onClick={() => { P.current?.gesto(i); pg(false); }}>{g.t}</button>)}</div>}
    {menu && <Hoja titulo={solo ? 'En pausa' : 'Ajustes'} alCerrar={() => pm(false)}>
      {!solo && <p class="nota">{M.sigue}</p>}
      <Interruptor on={E.ajustes.musica} al={v => { cambia({ ajustes: { ...E.ajustes, musica: v ? 1 : 0 } }); musica(M.id); }}>Música</Interruptor>
      <Interruptor on={E.ajustes.sonido} al={v => cambia({ ajustes: { ...E.ajustes, sonido: v ? 1 : 0 } })}>Sonidos</Interruptor>
      <Interruptor on={E.ajustes.voces} al={v => { cambia({ ajustes: { ...E.ajustes, voces: v ? 1 : 0 } }); if (!v) calla(); }}>Voces</Interruptor>
      <Btn clase="ancho" onClick={() => pm(false)}>Seguir jugando</Btn>
      <Btn clase="ancho uva" onClick={() => { pm(false); alSalir(); }}>{solo ? 'Dejar la misión' : anfitrion ? 'Terminar para todos' : 'Salir de la sala'}</Btn></Hoja>}
  </main>;
}
