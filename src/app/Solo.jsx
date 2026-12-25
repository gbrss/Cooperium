import { useEffect, useRef, useState } from 'preact/hooks';
import { E, usa, NIVELES, siguiente, terminoSolo, lee, guarda } from './nucleo.js';
import { Mapa } from './Mapa.jsx';
import { Relato } from './Relato.jsx';
import { Juego } from './Juego.jsx';
import { Final } from './Final.jsx';
import { Local } from '../juego/Local.js';
import { precarga } from '../juego/precarga.js';
import { despuesDe, mundoDe } from '../../shared/mundos.js';
import { musica } from '../juego/sonido.js';
/** Historia y modo libre en solitario, con Lata. */
export function Solo({ alSalir, nivel: pedido }) {
  usa(); const yo = E.yo, [n, pn] = useState(pedido || siguiente(yo, 'solo') || 'n1'), [v, pv] = useState('mapa'), [suave, ps] = useState(lee('suave', 0)), [canal, pc] = useState(null), [ini, pi] = useState(null), [fin, pf] = useState(null), [vez, pz] = useState(0), fallos = useRef(0);
  useEffect(() => { musica('menu'); }, []); useEffect(() => { precarga([yo.char, 'lata'], mundoDe(n).id); }, [mundoDe(n).id]); useEffect(() => () => canal?.cerrar(), [canal]);
  const arma = id => { const c = new Local({ nivel: id, suave: !!suave, yo: { char: yo.char, nick: yo.nick, casco: yo.casco, broche: yo.broche } }); c.abrir(m => { if (m.t === 'inicio') pi(m); else c.oye?.(m); }); pc(c); pf(null); pz(x => x + 1); pv('juego'); };
  const elige = id => { pn(id); if (!NIVELES[id].libre && !lee('antes-' + id, 0)) pv('antes'); else arma(id); };
  const termina = async m => { let tuyo = null; try { tuyo = await terminoSolo(m.r, yo.char); } catch (e) { console.error(e); } fallos.current = m.r.gano ? 0 : fallos.current + 1; pf({ ...m, tuyo }); pv('fin'); };
  if (v === 'antes') return <Relato nivel={n} solo alTerminar={() => { guarda('antes-' + n, 1); arma(n); }} />;
  if (v === 'intro') return <Relato nivel={n} solo alTerminar={() => { guarda('antes-' + n, 1); pv('mapa'); }} />;
  if (v === 'despues') return <Relato nivel={n} parte="despues" solo alTerminar={() => { guarda('despues-' + n, 1); const s = despuesDe(n); if (s) pn(s); pv('mapa'); musica('menu'); }} />;
  if (v === 'juego' && ini) return <Juego key={vez} canal={canal} inicio={ini} alFin={termina} alSalir={() => { canal.cerrar(); pv('mapa'); musica('menu'); }} />;
  if (v === 'fin' && fin) {
    const { r } = fin, sig = despuesDe(n), sigue = () => { if (!lee('despues-' + n, 0)) pv('despues'); else if (sig) { pn(sig); pv('mapa'); } else pv('mapa'); };
    const acciones = r.gano && !r.libre ? [{ t: 'Seguir', f: sigue }, { t: 'Repetir', f: () => arma(n) }] : [{ t: 'Otra vez', f: () => arma(n) }, ...(fallos.current >= 2 && !suave ? [{ t: 'Probar en modo tranquilo', f: () => { ps(1); guarda('suave', 1); pv('mapa'); } }] : []), { t: 'Volver al mapa', f: () => pv('mapa') }];
    return <Final m={fin} yo={1} acciones={acciones} nota={fin.tuyo?.sinRed ? 'Jugaste sin conexión. Se guardará en tu cuenta cuando vuelva.' : null} />;
  }
  return <Mapa key={mundoDe(n).id + n} yo={yo} modo="solo" inicial={n} suave={suave} alSuave={x => { ps(x ? 1 : 0); guarda('suave', x ? 1 : 0); }} alVolver={alSalir} alElegir={elige} alIntro={id => { pn(id); pv('intro'); }} />;
}
