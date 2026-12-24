import { useEffect, useRef } from 'preact/hooks';
import { Titere, cargarTiteres } from '../juego/titere.js';
import { BROCHES } from '../../shared/logros.js';
import { luz } from '../juego/base.js';
/** El personaje tal como sale en el juego, con su casco y su broche puestos. */
export function Muneco({ char, casco, broche, alto = 260 }) {
  const ref = useRef(), est = useRef({ camina: 0 });
  useEffect(() => { let vivo = true, raf; const cv = ref.current, x = cv.getContext('2d'), d = Math.min(devicePixelRatio || 1, 2), W = alto * .96; cv.width = W * d; cv.height = alto * d;
    cargarTiteres([char]).then(() => { if (!vivo) return; const T = new Titere({ id: 3, char, casco, broche }), k = (alto - 34) / (T.alto + 62) ; T.feliz = 500; let u = performance.now(); const e = { x: 0, y: 0, dir: 1, mov: 0 };
      const f = t => { if (!vivo) return; raf = requestAnimationFrame(f); const ms = Math.min(50, t - u); u = t; e.mov = est.current.camina > t ? 1 : 0; T.mueve(e, ms, t); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, alto); x.translate(W / 2 - (char === 'pomelo' ? 8 : char === 'cielo' ? 0 : 0) * k, alto - 22); x.scale(k, k); T.dibuja(x, e, t); const b = T.broche_(e), c = BROCHES[broche]?.c[0] || '#fff0bd'; luz(x, b[0], b[1], 34 + Math.sin(t * .004) * 5, c === 'arcoiris' ? `#${['ff8a8a', 'ffd154', '8dff9e', '7fd8ff', 'c9a6ff'][Math.floor(t / 400) % 5]}` : c, .95); }; raf = requestAnimationFrame(f); });
    return () => { vivo = false; cancelAnimationFrame(raf); }; }, [char, casco, broche, alto]);
  return <canvas ref={ref} class="muneco" style={{ width: alto * .96, height: alto }} role="img" aria-label="Tu personaje con su traje" onPointerDown={() => (est.current.camina = performance.now() + 1500)} />;
}
