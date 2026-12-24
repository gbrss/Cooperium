// La cabeza de Lata: elige qué hacer, camina hasta allá y aprieta el botón.
import { PUESTOS, CAJAS } from './mapa.js';
import { ruta, guiar } from './movimiento.js';

const llegar = (p, d, x) => ruta(p.d, p.x, d, x).costo / 335;
const angulo = d => ((d + 540) % 360 + 360) % 360 - 180;

/** Metas posibles con su urgencia. */
function opciones(S, p) {
  const o = [], B = p.bot, otros = S.activos.filter(q => q !== p && !q.caido), ocupado = id => otros.some(q => q.hace?.id === id && q.hace.q !== 'conectar') || otros.some(q => q.bot?.meta?.id === id);
  const lleva = t => otros.filter(q => q.carga === t).length, sueltos = S.cosas.filter(c => c.tipo === 'extintor').length, llamas = S.fallas.filter(f => f.tipo === 'fuego').length;
  if (S.fase === 'enlace') { const l = S.luces.filter(l => !l.q || l.q === p.id).filter(l => !otros.some(q => !q.bot && q.d === l.d && Math.abs(q.x - l.x) < 90)).filter(l => !ocupado(l.id)).sort((a, b) => llegar(p, a.d, a.x) - llegar(p, b.d, b.x))[0] || S.luces.find(l => !l.q); return l ? [{ q: 'luz', id: l.id, d: l.d, x: l.x, u: 100 }] : []; }
  for (const q of S.activos) if (q.caido && q !== p) o.push({ q: 'levantar', id: q.id, d: q.d, x: q.x, u: 95 });
  let grietas = 0;
  for (const f of S.fallas) {
    if (f.tipo === 'cable') {
      const libreA = !f.qa || f.qa === p.id, libreB = !f.qb || f.qb === p.id, ya = f.qa || f.qb;
      let l = !libreA ? 1 : !libreB ? 0 : null;
      if (l === null) { // deja a la persona la punta que le queda más cerca
        const h = otros.find(q => !q.bot), A = CAJAS[f.a], C = CAJAS[f.b]; l = h ? (ruta(h.d, h.x, A.d, A.x).costo < ruta(h.d, h.x, C.d, C.x).costo ? 1 : 0) : otros.some(q => q.bot?.meta?.id === f.id && q.bot.meta.l === 0) ? 1 : 0;
      }
      if (otros.some(q => q.bot?.meta?.id === f.id && q.bot.meta.l === l)) continue;
      const c = CAJAS[l ? f.b : f.a]; o.push({ q: 'cable', id: f.id, l, d: c.d, x: c.x, u: ya ? 110 : 62 });
    } else if (ocupado(f.id)) continue;
    else if (f.tipo === 'fuga') o.push({ q: 'fuga', id: f.id, d: f.d, x: f.x, u: 58 });
    else if (f.tipo === 'grieta') { if (grietas++ < lleva('parche')) continue; o.push({ q: 'grieta', id: f.id, d: f.d, x: f.x, u: 70, cosa: 'parche' }); }
    else if (f.tipo === 'fuego') { if (p.carga !== 'extintor' && (!sueltos || lleva('extintor') * 2 >= llamas)) continue; o.push({ q: 'fuego', id: f.id, d: f.d, x: f.x, u: 80, cosa: 'extintor' }); }
  }
  const caldera = otros.some(q => q.carga === 'saco') ? 24 : 0;
  if (S.presion < 78) o.push({ q: 'caldera', d: 3, x: PUESTOS.caldera.x, u: (S.presion < 30 ? 92 : S.presion < 52 ? 74 : 30) - caldera, cosa: 'saco' });
  for (const q of S.pelusas) if (q.e !== 3 && !ocupado(q.id)) o.push({ q: 'pelusa', id: q.id, d: q.d, x: q.x, u: 60 });
  if ((S.rocas.some(r => !r.e) || S.lluvia) && !S.escudo.op && !S.fallas.some(f => f.tipo === 'cable')) o.push({ q: 'escudo', d: 0, x: PUESTOS.escudo.x, u: 88 });
  return o;
}
const vale = (S, p, m) => {
  if (!m) return false;
  if (m.q === 'caldera') return p.carga === 'saco' || S.presion < 92;
  if (m.q === 'escudo') return !!(S.lluvia || S.rocas.some(r => !r.e)) || m.fijo > S.t;
  if (m.q === 'ven') return m.fijo > S.t;
  if (m.q === 'levantar') return !!S.jug.get(m.id)?.caido;
  if (m.q === 'pelusa') { const q = S.pelusas.find(q => q.id === m.id && q.e !== 3); if (q) { m.d = q.d; m.x = q.x; } return !!q; }
  if (m.q === 'luz') return S.luces.some(l => l.id === m.id && (!l.q || l.q === p.id));
  return S.fallas.some(f => f.id === m.id);
};
function deOrden(S, p, o) {
  if (o.q === 'caldera') return { q: 'caldera', d: 3, x: PUESTOS.caldera.x, cosa: 'saco', manda: 1 };
  if (o.q === 'escudo') return { q: 'escudo', d: 0, x: PUESTOS.escudo.x, manda: 1, fijo: S.t + 30000 };
  if (o.q === 'ven') { const h = S.activos.find(q => !q.bot); return h && { q: 'ven', d: h.d, x: h.x + 70, manda: 1, fijo: S.t + 5000 }; }
  return opciones(S, p).find(m => m.id === o.id) && { ...opciones(S, p).find(m => m.id === o.id), manda: 1 };
}

/** Devuelve la palanca [x, y] y aprieta el botón cuando corresponde. */
export function pensar(S, p, ms) {
  const B = p.bot; B.t -= ms; if (p.caido) { B.meta = null; return [0, 0]; }
  if (p.puesto === 'escudo') {
    const r = S.rocas.filter(r => !r.e && r.r > .98).sort((a, b) => (a.r - 1) / a.v - (b.r - 1) / b.v)[0];
    if (r) { B.quieta = S.t; const d = angulo(r.f - S.escudo.meta); S.gira(p.id, S.escudo.meta + Math.max(-1, Math.min(1, d / 20)) * Math.min(Math.abs(d), .2 * ms * (B.tino || 1))); }
    else if (!S.lluvia && S.t - (B.quieta || S.t) > 1800 && !(B.meta?.fijo > S.t)) { S.accion(p.id, true); B.meta = null; }
    else B.quieta ||= S.t;
    return [0, 0];
  }
  if (p.hace) {
    // si nadie toma la otra punta del cable, no se queda esperando para siempre
    if (p.hace.q === 'conectar') { const f = S.fallas.find(f => f.id === p.hace.id); B.cable = f && !(f.qa && f.qb) ? (B.cable || 0) + ms : 0; if (B.cable > 9000 && S.fallas.length > 1) { S.accion(p.id, false); B.cable = 0; B.evita = p.hace?.id; B.meta = null; } }
    return [0, 0];
  }
  if (B.orden) { B.meta = deOrden(S, p, B.orden) || B.meta; B.orden = null; B.t = 700; }
  if (!vale(S, p, B.meta) || (B.t <= 0 && !B.meta?.manda)) {
    const l = opciones(S, p).map(m => ({ ...m, s: m.u - llegar(p, m.d, m.x) * 5 + (B.meta && B.meta.q === m.q && B.meta.id === m.id ? 12 : 0) - (m.cosa && p.carga && p.carga !== m.cosa ? 8 : 0) })).sort((a, b) => b.s - a.s);
    const nueva = l[0] || null; if (!nueva || nueva.q !== B.meta?.q || nueva.id !== B.meta?.id) B.piensa = B.lento ?? 380; B.meta = nueva; B.t = 900;
  }
  if (B.piensa > 0) { B.piensa -= ms; return [0, 0]; }
  const m = B.meta;
  if (!m) { // sin tareas: se acerca a su compañero
    const h = S.activos.find(q => !q.bot); if (p.carga && S.fallas.length === 0 && p.carga !== 'saco') { S.dejar(p); }
    return h && h.esc < 0 && (h.d !== p.d || Math.abs(h.x - p.x) > 190) ? guiar(p, h.d, h.x + (p.x < h.x ? -110 : 110), 40) : [0, 0];
  }
  if (m.cosa && p.carga !== m.cosa) {
    if (p.carga && p.esc < 0) S.dejar(p);
    const c = S.cosas.filter(c => c.tipo === m.cosa).sort((a, b) => llegar(p, a.d, a.x) - llegar(p, b.d, b.x))[0], f = m.cosa === 'saco' ? PUESTOS.sacos : m.cosa === 'parche' ? PUESTOS.parches : null;
    const de = f && (!c || llegar(p, f.d, f.x) <= llegar(p, c.d, c.x)) ? f : c; if (!de) { B.meta = null; return [0, 0]; }
    if (p.esc < 0 && p.d === de.d && Math.abs(p.x - de.x) < 40) { const o = S.objetivo(p); if (o && (o.hacer === 'tomar' || o.hacer === 'sacar') && o.cosa === m.cosa) S.accion(p.id, true); else if (o?.hacer === 'atrapar') S.accion(p.id, true); else { p.carga = m.cosa; if (c === de) S.cosas = S.cosas.filter(x => x !== c); S.ev('toma', { id: p.id, cosa: m.cosa }); } return [0, 0]; }
    return guiar(p, de.d, de.x, 24);
  }
  const cerca = m.q === 'fuego' ? 96 : m.q === 'pelusa' ? 50 : m.q === 'levantar' ? 54 : m.q === 'ven' ? 40 : 26;
  if (p.esc < 0 && p.d === m.d && Math.abs(p.x - m.x) <= cerca + 6) {
    if (m.q === 'ven') return [0, 0];
    const o = S.objetivo(p); if (o && o.hacer !== 'dejar') S.accion(p.id, true); else if (m.q === 'escudo' && !S.escudo.op) S.accion(p.id, true); else B.meta = null;
    return [0, 0];
  }
  return guiar(p, m.d, m.x + (m.q === 'fuego' ? (p.x < m.x ? -90 : 90) : 0), m.q === 'fuego' ? 10 : cerca);
}
