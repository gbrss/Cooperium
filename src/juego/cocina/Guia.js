// Enseña a cocinar jugando: mira el pedido más viejo y señala el siguiente paso, solo mientras hace falta.
import { PUESTOS, DE, cajaDe } from '../../../shared/cocina/mapa.js';
import { RECETAS, crudo, preparado, base, esPlato, contenido, servido, junta } from '../../../shared/cocina/recetas.js';
import { analiza } from '../../../shared/cocina/cerebro.js';
import { Guia } from '../nave/Guia.js';

const ART = { tomate: 'un tomate', zapallo: 'un zapallo', lechuga: 'una lechuga', cebolla: 'una cebolla', masa: 'masa' };
const EN = id => { const q = PUESTOS[id]; return { x: q.x, y: q.y - (q.tipo === 'olla' ? 130 : q.tipo === 'horno' ? 150 : q.tipo === 'ventana' ? 250 : 92) }; };
export class GuiaCocina extends Guia {
  evento(v, yo) {
    if (v.e === 'combo' && v.n === 3 && !this.sabe('ccombo', 1)) { this.aprende('ccombo'); this.aparte = { t: '¡Combo! Crece si se turnan los pasos', h: performance.now() + 4200 }; }
    if (!yo) return; if (v.e === 'listo') this.aprende('c' + v.tipo); if (v.e === 'echa') this.aprende('cecha'); if (v.e === 'sirve') this.aprende(v.st < 3 ? 'csirve' : 'cjunta'); if (v.e === 'sale') this.aprende('csale'); if (v.e === 'atrapa') this.aprende('cgaviota'); if (v.e === 'remoja') this.aprende('cremoja'); if (v.e === 'toma') this.aprende('ctoma'); if (v.e === 'orden') this.aprende('clata'); if (v.e === 'hallazgo') this.aprende('cojo'); if (v.e === 'embiste' || v.e === 'bolsillo') this.aprende('habilidad');
  }
  mira(V, p, meta, a) {
    this.nuevo = null; this.nf = null; const T = 'ontouchstart' in window, ap = T ? 'Mantén apretado el botón' : 'Mantén Espacio', to = T ? 'Toca el botón' : 'Aprieta Espacio', d = q => Math.hypot(PUESTOS[q].x - p.x, PUESTOS[q].y - p.y), cerca = l => l.sort((x, y) => d(x) - d(y))[0];
    if (p.mov) this.camino = (this.camino || 0) + 1; if (this.camino === 40 && !this.s.camina) this.aprende('camina');
    const c = p.carga, solo = V.activos.filter(q => q.id !== 100).length < 2, lata = V.activos.some(q => q.id === 100), listas = [...DE.olla, ...DE.horno].filter(q => V.e[q.id].l).map(q => q.id), en = (t, id, sab, n = 2) => { if (!this.sabe(sab, n) && id !== undefined) this.di(meta?.id === id && meta.hacer !== 'nada' ? t[1] || t[0] : t[0], EN(id)); }, libre = t => DE[t].filter(q => !V.e[q.id].i).map(q => q.id);
    if (p.caido) this.di(solo && !lata ? 'Ya te levantas...' : 'Pide ayuda: alguien puede levantarte');
    else if (V.fase === 'enlace') { const l = V.luces.filter(l => !l.q || l.q === p.id).sort((x, y) => Math.hypot(x.x - p.x, x.y - p.y) - Math.hypot(y.x - p.x, y.y - p.y))[0]; this.di(V.luces.every(l => l.q) ? '¡No paren de revolver!' : 'Párate en una luz y mantén apretado', l && { x: l.x, y: l.y - 70 }); }
    else if (!this.s.camina) this.di(T ? 'Muévete con el pulgar izquierdo' : 'Muévete con las flechas o WASD');
    else if (V.fuegos.length && !this.sabe('cfuego')) { const f = V.fuegos[0].st; if (c === 'extintor') this.di(meta?.hacer === 'apagar' ? ap + ' para apagar' : 'Acércate al fuego', EN(f)); else if (!c && V.ext) this.di('¡Fuego! Toma el extintor', EN(3)); else if (c) this.di('¡Fuego! Suelta eso y toma el extintor', EN(3)); }
    else if (servido(c)) { if (V.pedidos.some(o => o.r === servido(c))) en(['Llévalo a la ventana', to + ' para entregarlo'], 4, 'csale', 3); }
    else if (c?.startsWith('sucio')) en(['Lleva los platos al agua', to], 11, 'cremoja');
    else if (c && esPlato(c)) { const m = PUESTOS.filter(q => junta(c, V.e[q.id].i)).map(q => q.id); if (listas.length && !contenido(c)) en(['Sirve en el plato lo que ya está listo', to + ' para servir'], cerca(listas), 'csirve', 3); else if (m.length) en(['Suma lo picado al plato', to + ' para servirlo'], cerca(m), 'cjunta', 2); else if (!this.sabe('csirve')) this.di('Cuando la olla esté lista, sirve aquí'); }
    else if (crudo(c)) en(['Déjalo en una tabla para picarlo', to + ' y después mantén para picar'], cerca(libre('tabla')), 'cpicar');
    else if (preparado(c)) { const A = analiza(V), f = A.faltas.find(f => f.i === base(c) && typeof f.st === 'number'), pl = PUESTOS.filter(q => junta(V.e[q.id].i, c)).map(q => q.id); if (f) en([PUESTOS[f.st].tipo === 'horno' ? 'Al horno' : 'A la olla', to + ' para echarlo'], f.st, 'cecha', 3); else if (pl.length) en(['Ponlo en el plato', to], cerca(pl), 'cjunta'); else if (A.faltas.some(f => f.i === base(c) && f.st === 'plato') && !this.sabe('cjunta')) this.di('Déjalo en un mesón y trae un plato', EN(cerca(libre('meson')) ?? 13)); }
    else if (!c) {
      const g = V.gaviotas.find(g => g.e === 1), tab = DE.tabla.filter(q => crudo(V.e[q.id].i) && !V.activos.some(o => o.hace?.id === q.id)).map(q => q.id), pic = PUESTOS.filter(q => preparado(V.e[q.id].i)).map(q => q.id);
      if (g && !this.sabe('cgaviota')) this.di(meta?.hacer === 'espantar' ? to + ': ¡fuera!' : 'Una gaviota: acércate y espántala', EN(g.st));
      else if (listas.length && V.limpios && !this.sabe('csirve', 3)) this.di('¡Está listo! Toma un plato limpio', EN(12));
      else if (V.limpios < 2 && V.fregar && !this.sabe('clavar')) en(['Faltan platos: ve a lavar', ap + ' para lavar'], 11, 'clavar');
      else if (V.limpios < 2 && V.sucios && !this.sabe('cremoja')) this.di('Recoge los platos sucios', EN(5));
      else if (tab.length && !this.sabe('cpicar', 3)) en(['Falta picar esto', ap + ' para picar'], cerca(tab), 'cpicar', 3);
      else if (pic.length && !this.sabe('cecha', 3)) this.di('Toma lo que ya está picado', EN(cerca(pic)));
      else if (V.pedidos.length && !this.sabe('csale', 2)) { const f = analiza(V).faltas.find(f => !f.de); if (f) this.di(`${RECETAS[(V.pedidos.find(o => o.t === f.t) || V.pedidos[0]).r].n}: toma ${ART[f.i]}`, EN(cajaDe(f.i).id)); else if (!this.sabe('csirve')) this.di('Se está cocinando. Espera un poco'); }
      else if (lata && solo && !this.sabe('clata', 1) && V.t > 45000) this.di(T ? 'Toca un puesto para mandar a Lata' : 'Haz clic en un puesto para mandar a Lata');
      else if (p.char === 'ola' && V.halla && !this.sabe('cojo', 2)) this.di('Solo tú ves esa propina: recógela', { x: V.halla.x, y: V.halla.y - 90 });
      else if (p.char === 'miga' && !this.sabe('habilidad', 1) && V.t > 25000) this.di('El botón chico es tu embestida');
    }
    if (c && !this.nuevo && p.char === 'boldo' && !this.sabe('habilidad', 1) && V.t > 25000) this.di('El botón chico guarda esto en la boca');
    if (!this.nuevo && this.aparte && a < this.aparte.h) this.di(this.aparte.t);
    this.flecha = this.nf; if (this.nuevo !== this.tip && a > this.mudo) { this.tip = this.nuevo; this.mudo = a + 350; this.P.avisa.tip(this.tip); }
  }
}
