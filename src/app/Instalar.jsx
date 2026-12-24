// Invita a dejar el juego en la pantalla de inicio. En Android y computador hay botón; en iPhone se explica cómo.
import { useEffect, useState } from 'preact/hooks';
import { E, usa, lee, guarda } from './nucleo.js';
import { instalada, esIphone, puede, abre, alCambiar } from '../scripts/instalar.js';
import { Btn, Hoja } from './piezas.jsx';
import { Icono } from './iconos.jsx';
import { toca } from '../juego/sonido.js';

export function Instalar({ siempre = false }) {
  usa(); const [, f] = useState(0), [hoja, ph] = useState(false), yo = E.yo; useEffect(() => alCambiar(() => f(n => n + 1)), []);
  const ios = esIphone(); if (instalada() || !(puede() || ios)) return null;
  // en la pantalla principal aparece recién después de la primera partida, y se puede quitar
  if (!siempre && (lee('sin-instalar', 0) || !(yo?.stats?.partidas || yo?.estrellas))) return null;
  const ya = () => ios ? ph(true) : abre();
  return <>{siempre ? <Btn clase="ancho uva" onClick={ya}><Icono n="bajar" />Ponerlo en mi pantalla</Btn>
    : <div class="tarjeta instala"><img src="/iconos/192.png" alt="" width="64" height="64" /><div><h2>Déjalo a mano</h2><p>Ponlo en tu pantalla de inicio y juega a pantalla completa.</p><div class="fila"><Btn clase="chico" onClick={ya}>{ios ? 'Ver cómo' : 'Instalar'}</Btn><button type="button" class="enlace" onClick={() => { toca('boton'); guarda('sin-instalar', 1); f(n => n + 1); }}>Ahora no</button></div></div></div>}
    {hoja && <Hoja titulo="En tu iPhone" alCerrar={() => ph(false)}>
      {E.google && !yo?.google && <p class="ojo-g">Primero entra con Google desde «Progreso». La versión de tu pantalla empieza con una sesión nueva y así recuperas tu avance.</p>}
      <ol class="como"><li><Icono n="subir" /><span>En Safari, toca <b>Compartir</b>.</span></li><li><Icono n="cuadro" /><span>Baja y elige <b>Agregar a inicio</b>.</span></li><li><Icono n="check" /><span>Toca <b>Agregar</b>. Listo, ya tienes su ícono.</span></li></ol>
      <Btn clase="ancho" onClick={() => ph(false)}>Entendido</Btn></Hoja>}</>;
}
