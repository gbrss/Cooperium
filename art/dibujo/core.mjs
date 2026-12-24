// Cooperium — núcleo de dibujo. Todo el arte sale de aquí: formas, volumen, luz y ojos.
// Coordenadas: x=0 es el centro del personaje, y=0 es el suelo, hacia arriba es negativo.

let _n = 0;
export const uid = (p = 'i') => `${p}_${(_n++).toString(36)}`;
export const resetIds = () => { _n = 0; };

let STYLE = 'vinilo';
export const setStyle = s => { STYLE = s; };
export const getStyle = () => STYLE;

/* ---------- color (OKLCH) ---------- */
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lin = c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
const gam = c => c <= .0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - .055;
export function toLch(hex) {
  const h = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map(i => lin(parseInt(h.substr(i, 2), 16) / 255));
  const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b);
  const m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b);
  const s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  const L = .2104542553 * l + .793617785 * m - .0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s;
  const B = .0259040371 * l + .7827717662 * m - .808675766 * s;
  return [L, Math.hypot(A, B), (Math.atan2(B, A) * 180 / Math.PI + 360) % 360];
}
export function fromLch([L, C, h]) {
  const A = C * Math.cos(h * Math.PI / 180), B = C * Math.sin(h * Math.PI / 180);
  const l = (L + .3963377774 * A + .2158037573 * B) ** 3;
  const m = (L - .1055613458 * A - .0638541728 * B) ** 3;
  const s = (L - .0894841775 * A - 1.291485548 * B) ** 3;
  return '#' + [
    4.0767416621 * l - 3.3077115913 * m + .2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s,
    -.0041960863 * l - .7034186147 * m + 1.707614701 * s,
  ].map(c => Math.round(clamp(gam(clamp(c))) * 255).toString(16).padStart(2, '0')).join('');
}
const toward = (h, target, by) => { // gira el tono hacia target por el camino corto
  let d = ((target - h + 540) % 360) - 180;
  return h + Math.sign(d) * Math.min(Math.abs(d), by);
};
/** Sombra: baja la luz y gira hacia el violeta. */
export const sh = (hex, a = 1) => { const [L, C, h] = toLch(hex); return fromLch([clamp(L - .115 * a), C * (1 - .04 * a), toward(h, 292, 11 * a)]); };
/** Luz: sube y gira hacia el amarillo. */
export const li = (hex, a = 1) => { const [L, C, h] = toLch(hex); return fromLch([clamp(L + .085 * a, 0, .985), C * (1 - .16 * a), toward(h, 92, 7 * a)]); };
export const mix = (a, b, t) => {
  const f = h => { const [L, C, H] = toLch(h); return [L, C * Math.cos(H * Math.PI / 180), C * Math.sin(H * Math.PI / 180)]; };
  const p = f(a), q = f(b), r = p.map((v, i) => v + (q[i] - v) * t);
  return fromLch([r[0], Math.hypot(r[1], r[2]), Math.atan2(r[2], r[1]) * 180 / Math.PI]);
};

/* ---------- trazos ---------- */
const f = n => +n.toFixed(1);
/** Curva cerrada y suave que pasa por los puntos. [x,y,0] = esquina viva; [x,y,k] = tensión propia. */
export function blob(pts, k = 1, closed = true) {
  const n = pts.length, P = i => pts[(i + n) % n], K = p => p[2] === undefined ? k : p[2];
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = closed || i > 0 ? P(i - 1) : P(0), b = P(i), c = P(i + 1), e = closed || i < n - 2 ? P(i + 2) : P(n - 1);
    d += `C${f(b[0] + (c[0] - a[0]) / 6 * K(b))} ${f(b[1] + (c[1] - a[1]) / 6 * K(b))} ${f(c[0] - (e[0] - b[0]) / 6 * K(c))} ${f(c[1] - (e[1] - b[1]) / 6 * K(c))} ${f(c[0])} ${f(c[1])}`;
  }
  return d + (closed ? 'Z' : '');
}
export const line = (pts, k = 1) => blob(pts, k, false);
export const poly = pts => pts.map((p, i) => `${i ? 'L' : 'M'}${f(p[0])} ${f(p[1])}`).join('') + 'Z';
export function ell(cx, cy, rx, ry = rx, rot = 0) {
  const k = .5523, c = Math.cos(rot * Math.PI / 180), s = Math.sin(rot * Math.PI / 180);
  const t = (x, y) => `${f(cx + x * c - y * s)} ${f(cy + x * s + y * c)}`;
  return `M${t(rx, 0)}C${t(rx, ry * k)} ${t(rx * k, ry)} ${t(0, ry)}C${t(-rx * k, ry)} ${t(-rx, ry * k)} ${t(-rx, 0)}C${t(-rx, -ry * k)} ${t(-rx * k, -ry)} ${t(0, -ry)}C${t(rx * k, -ry)} ${t(rx, -ry * k)} ${t(rx, 0)}Z`;
}
export function rrect(x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2); const k = r * .4477;
  return `M${f(x + r)} ${f(y)}L${f(x + w - r)} ${f(y)}C${f(x + w - k)} ${f(y)} ${f(x + w)} ${f(y + k)} ${f(x + w)} ${f(y + r)}L${f(x + w)} ${f(y + h - r)}C${f(x + w)} ${f(y + h - k)} ${f(x + w - k)} ${f(y + h)} ${f(x + w - r)} ${f(y + h)}L${f(x + r)} ${f(y + h)}C${f(x + k)} ${f(y + h)} ${f(x)} ${f(y + h - k)} ${f(x)} ${f(y + h - r)}L${f(x)} ${f(y + r)}C${f(x)} ${f(y + k)} ${f(x + k)} ${f(y)} ${f(x + r)} ${f(y)}Z`;
}
/** Traslada un trazo absoluto (M, L, C, Q, Z). */
export const shift = (d, dx, dy) => { let i = 0; return d.replace(/-?\d*\.?\d+/g, v => f(+v + (i++ % 2 ? dy : dx))).replace(/(\d)-/g, '$1 -'); };
/** Extremidad: curva gruesa de ancho variable que pasa por los puntos. */
export function limb(pts, ws, { cap0 = 1, cap1 = 1, n = 5 } = {}) {
  const m = pts.length, P = i => pts[Math.max(0, Math.min(m - 1, i))], S = [];
  for (let i = 0; i < m - 1; i++) for (let j = 0; j < n + (i === m - 2 ? 1 : 0); j++) {
    const t = j / n, a = P(i - 1), b = P(i), c = P(i + 1), e = P(i + 2), t2 = t * t, t3 = t2 * t;
    const q = z => .5 * (2 * b[z] + (c[z] - a[z]) * t + (2 * a[z] - 5 * b[z] + 4 * c[z] - e[z]) * t2 + (3 * b[z] - a[z] - 3 * c[z] + e[z]) * t3);
    S.push([q(0), q(1), ws[i] + (ws[i + 1] - ws[i]) * t]);
  }
  const L = [], R = [], N = S.length;
  S.forEach((p, i) => {
    const a = S[Math.max(0, i - 1)], b = S[Math.min(N - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, w = p[2] / 2;
    const ok = (x, y) => S.every(q => Math.hypot(q[0] - x, q[1] - y) > q[2] / 2 * .93);
    const l1 = [p[0] + nx * w, p[1] + ny * w], r1 = [p[0] - nx * w, p[1] - ny * w];
    if (ok(...l1)) L.push(l1); if (ok(...r1)) R.unshift(r1);
  });
  const cap = (p, q, k) => { const l = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1, ux = (p[0] - q[0]) / l, uy = (p[1] - q[1]) / l, w = p[2] / 2 * k; const o = []; for (const a of [45, 0, -45]) { const r = a * Math.PI / 180; o.push([p[0] + (ux * Math.cos(r) - uy * Math.sin(r)) * w, p[1] + (uy * Math.cos(r) + ux * Math.sin(r)) * w]); } return o; };
  const end = cap1 ? cap(S[N - 1], S[N - 2], cap1) : [], st = cap0 ? cap(S[0], S[1], cap0) : [];
  return blob([...L, ...end, ...R, ...st]);
}
/** Borde de nube: ondas redondas alrededor de una elipse. */
export function cloudy(cx, cy, rx, ry, n, amp, rot = 0, from = 0, to = 360) {
  let d = ''; const A = i => (from + (to - from) * i / n + rot) * Math.PI / 180;
  for (let i = 0; i < n; i++) {
    const a = A(i), b = A(i + 1), p = [cx + rx * Math.cos(a), cy + ry * Math.sin(a)], q = [cx + rx * Math.cos(b), cy + ry * Math.sin(b)];
    const o = r => [Math.cos(r) * amp * 1.35, Math.sin(r) * amp * 1.35], u = o(a + (b - a) * .12), v = o(b - (b - a) * .12);
    d += `${i ? '' : `M${f(p[0])} ${f(p[1])}`}C${f(p[0] + u[0])} ${f(p[1] + u[1])} ${f(q[0] + v[0])} ${f(q[1] + v[1])} ${f(q[0])} ${f(q[1])}`;
  }
  return d + 'Z';
}
/** Borde de pelaje: mechones con punta. list = [ángulo, largo] o cantidad uniforme. */
export function furry(cx, cy, rx, ry, n, amp, lean = .35, rot = 0) {
  let d = ''; const A = i => (360 * i / n + rot) * Math.PI / 180;
  for (let i = 0; i < n; i++) {
    const a = A(i), b = A(i + 1), m = a + (b - a) * (.5 + lean), am = typeof amp === 'function' ? amp(i) : amp;
    const p = [cx + rx * Math.cos(a), cy + ry * Math.sin(a)], q = [cx + rx * Math.cos(b), cy + ry * Math.sin(b)], t = [cx + (rx + am) * Math.cos(m), cy + (ry + am) * Math.sin(m)];
    const h = a + (b - a) * .38, u = [cx + (rx + am * .62) * Math.cos(h), cy + (ry + am * .62) * Math.sin(h)], w = b - (b - a) * .04, v = [cx + (rx + am * .3) * Math.cos(w), cy + (ry + am * .3) * Math.sin(w)];
    d += `${i ? '' : `M${f(p[0])} ${f(p[1])}`}C${f((p[0] + u[0]) / 2)} ${f((p[1] + u[1]) / 2)} ${f(u[0])} ${f(u[1])} ${f(t[0])} ${f(t[1])}C${f(v[0])} ${f(v[1])} ${f(v[0])} ${f(v[1])} ${f(q[0])} ${f(q[1])}`;
  }
  return d + 'Z';
}

/* ---------- volumen ---------- */
const FRAME = 'M-3000 -3000L6000 -3000L6000 6000L-3000 6000Z';
export const INK = '#2b1836';
/**
 * Pieza con volumen. La luz siempre entra por arriba a la izquierda:
 * base con degradado corto + plano de sombra recortado + filo de luz.
 */
export function vol(d, c, o = {}) {
  const { s = 9, r = 4, so = .5, ro = .55, inner = '', top = '', g = 1, line: lw = 5, shc, lic } = o;
  const cid = uid('c'), S = shc || sh(c, 1.35), Li = lic || li(c, 1.35);
  if (STYLE === 'papel') {
    return `<path d="${shift(d, 3, 5)}" fill="#3b1d2e" opacity=".26"/><clipPath id="${cid}"><path d="${d}"/></clipPath><path d="${d}" fill="${c}"/><g clip-path="url(#${cid})">${inner}<path d="${d}" fill="url(#grano)"/><path d="${FRAME}${shift(d, 1.5, 2)}" fill-rule="evenodd" fill="#fff" opacity=".6"/>${top}</g>`;
  }
  if (STYLE === 'tinta') {
    return `<clipPath id="${cid}"><path d="${d}"/></clipPath><path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${lw * 1.7}" stroke-linejoin="round"/><path d="${d}" fill="${li(c, .25)}"/><g clip-path="url(#${cid})">${inner}<path d="${FRAME}${shift(d, -s * .9, -s)}" fill-rule="evenodd" fill="${sh(c, 1.9)}" opacity=".55"/><path d="${FRAME}${shift(d, -s * 1.9, -s * 2.1)}" fill-rule="evenodd" fill="url(#trama)" opacity=".34"/>${top}</g>`;
  }
  if (STYLE.startsWith('paso')) {
    const n = +STYLE[4];
    return `<clipPath id="${cid}"><path d="${d}"/></clipPath><path d="${d}" fill="${c}"/><g clip-path="url(#${cid})">${inner}${n > 1 ? `<path d="${FRAME}${shift(d, -s, -s * 1.1)}" fill-rule="evenodd" fill="${S}" opacity="${n === 2 ? .85 : so}"/>` : ''}${n > 2 ? `<path d="${FRAME}${shift(d, r * .8 * 1.3, r * 1.3)}" fill-rule="evenodd" fill="${li(c, 2)}" opacity=".95"/>` : ''}</g>`;
  }
  const gid = uid('g');
  return `<linearGradient id="${gid}" x1=".22" y1="0" x2=".72" y2="1"><stop offset="0" stop-color="${li(c, .6 * g)}"/><stop offset=".48" stop-color="${c}"/><stop offset="1" stop-color="${sh(c, .55 * g)}"/></linearGradient><clipPath id="${cid}"><path d="${d}"/></clipPath><path d="${d}" fill="url(#${gid})"/><g clip-path="url(#${cid})">${inner}<path d="${FRAME}${shift(d, -s, -s * 1.1)}" fill-rule="evenodd" fill="${S}" opacity="${so}"/><path d="${FRAME}${shift(d, r * .8, r)}" fill-rule="evenodd" fill="${Li}" opacity="${ro}"/>${top}</g>`;
}
export const flat = (d, c, op = 1, extra = '') => `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${op}"` : ''} ${extra}/>`;
export const stroke = (d, c, w = 3, op = 1, extra = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${op < 1 ? ` opacity="${op}"` : ''} ${extra}/>`;
export const g = (s, tr = '', cls = '') => `<g${tr ? ` transform="${tr}"` : ''}${cls ? ` class="${cls}"` : ''}>${s}</g>`;
export const shine = (x, y, rx, ry, rot = -28, op = .45) => STYLE === 'vinilo' ? flat(ell(x, y, rx, ry, rot), '#ffffff', op) : '';
export const ground = (rx, ry = rx * .16, op = .22, x = 0) => flat(ell(x, 2, rx, ry), '#2b1240', op);

/* ---------- caras ---------- */
/** Ojo de vidrio: oscuro, con reflejo grande arriba y resplandor abajo. */
export function eye(x, y, r = 12, o = {}) {
  const { ry = r * 1.24, iris = '#7a4fb5', mood = 'open', look = [0, 0], lid = 0, lidc = '#ccc', tilt = 0, sc = '#ffffff', lash = 0, side = 1, low = 0 } = o;
  if (mood === 'happy') return stroke(line([[x - r * 1.05, y + r * .35], [x, y - r * .75], [x + r * 1.05, y + r * .35]]), INK, r * .42);
  if (mood === 'shut') return stroke(line([[x - r, y - r * .1], [x, y + r * .45], [x + r, y - r * .1]]), INK, r * .38);
  if (STYLE.startsWith('paso')) return flat(ell(x, y, r, ry), INK);
  const cid = uid('e'), gid = uid('q');
  const body = ell(x, y, r, ry);
  let s = `<clipPath id="${cid}"><path d="${body}"/></clipPath>`;
  if (mood === 'ring') { // iris de color a la vista (aves)
    s += flat(body, sc) + `<g clip-path="url(#${cid})">` + flat(ell(x + look[0], y + look[1], r * .62, ry * .62), INK) + flat(ell(x + look[0] - r * .22, y + look[1] - ry * .26, r * .22), '#fff') + '</g>';
  } else if (mood === 'scared') {
    s += flat(body, '#ffffff') + `<g clip-path="url(#${cid})">` + flat(ell(x + look[0], y + look[1], r * .5, r * .56), INK) + flat(ell(x + look[0] - r * .16, y + look[1] - r * .2, r * .17), '#fff') + '</g>';
  } else {
    s += `<radialGradient id="${gid}" cx=".5" cy="1.02" r=".78"><stop offset="0" stop-color="${li(iris, 1.2)}"/><stop offset=".45" stop-color="${iris}"/><stop offset="1" stop-color="${INK}"/></radialGradient>` + flat(body, `url(#${gid})`) + `<g clip-path="url(#${cid})">` + flat(ell(x - r * .3 + look[0], y - ry * (.38 - lid * 1.15) + look[1], r * .37, r * .42, -20), '#fff') + flat(ell(x + r * .36 + look[0] * .6, y + ry * .42 + look[1] * .5, r * .17), '#fff', .85) + '</g>';
  }
  if (lid) s += `<g clip-path="url(#${cid})"><g transform="rotate(${tilt} ${f(x)} ${f(y)})">` + flat(rrect(x - r * 2, y - ry * 2.2, r * 4, ry * 1.2 + ry * 2 * lid, 1), lidc) + flat(rrect(x - r * 2, y - ry * 1 + ry * 2 * lid - 3.2, r * 4, 3.2, 0), INK) + '</g></g>';
  if (low) s += `<g clip-path="url(#${cid})">` + flat(ell(x, y + ry * (1.75 - low), r * 1.7, ry * .9), lidc) + '</g>';
  if (lash) for (const a of [-12, 14, 40]) { const t = (-90 + side * (a + 22)) * Math.PI / 180; s += stroke(`M${f(x + Math.cos(t) * r)} ${f(y + Math.sin(t) * ry)}L${f(x + Math.cos(t) * (r + 6))} ${f(y + Math.sin(t) * (ry + 6))}`, INK, 2.6); }
  return s;
}
export const brow = (x, y, w, ang, c = INK, t = 5) => g(stroke(line([[x - w / 2, y + 1.5], [x, y - 2], [x + w / 2, y + 1.5]]), c, t), `rotate(${ang} ${x} ${y})`);
export const blush = (x, y, r, c, op = .5) => flat(ell(x, y, r, r * .62), c, op);
/** Boca abierta con lengua. */
export function grin(x, y, w, h, o = {}) {
  const { tongue = '#ff7d8a', dark = '#5a1836', tooth = 0, skew = 0 } = o, c = uid('m');
  const d = blob([[x - w / 2, y - h * .12 + skew, .4], [x, y + h * .06], [x + w / 2, y - h * .12 - skew, .4], [x + w * .34, y + h * .62], [x, y + h * .95], [x - w * .34, y + h * .62]]);
  return `<clipPath id="${c}"><path d="${d}"/></clipPath>` + flat(d, dark) + `<g clip-path="url(#${c})">` + flat(ell(x, y + h * 1.02, w * .34, h * .46), tongue) + (tooth ? flat(rrect(x - w * .13, y - h * .1, w * .26, h * .34, 3), '#fff') : '') + '</g>';
}

/** Broche de luz: de aquí sale el hilo que une al equipo. */
export function pin(x, y, r = 9, c = '#fff') {
  if (STYLE.startsWith('paso')) return '';
  if (STYLE === 'tinta') return flat(ell(x, y, r * 1.15), INK) + flat(ell(x, y, r * .72), '#fff3b0');
  if (STYLE === 'papel') return flat(ell(x + 1, y + 2, r), '#3b1d2e', .25) + flat(ell(x, y, r), '#fff3b0');
  const gid = uid('p');
  return `<radialGradient id="${gid}"><stop offset="0" stop-color="#fffbe6"/><stop offset=".35" stop-color="#ffeeb0" stop-opacity=".75"/><stop offset="1" stop-color="#ffd980" stop-opacity="0"/></radialGradient>` + flat(ell(x, y, r * 2.1), `url(#${gid})`) + flat(ell(x, y, r * .86), '#fff7d6') + flat(ell(x, y, r * .86), c, .16) + flat(ell(x - r * .24, y - r * .26, r * .3), '#ffffff');
}
/** Marca un corte de capa: el juego anima las piernas por separado. Fuera de eso no se ve. */
export const capa = n => `<!--capa:${n}-->`;
/** Separa un dibujo por sus marcas: { fondo, piernaI, piernaD, frente... } */
export const capas = s => { const o = {}; let n = 'fondo'; for (const t of s.split(/<!--capa:(\w+)-->/).entries()) { if (t[0] % 2) n = t[1]; else if (t[1].trim()) o[n] = (o[n] || '') + t[1]; } return o; };
export const svg = (inner, vb, w = '', h = '', extra = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"${w ? ` width="${w}"` : ''}${h ? ` height="${h}"` : ''} ${extra}>${inner.replace(/<!--capa:\w+-->/g, '')}</svg>`;

export const STYLE_DEFS = `<pattern id="grano" width="60" height="60" patternUnits="userSpaceOnUse">${Array.from({ length: 70 }, (_, i) => { const a = (i * 7919) % 6007 / 6007, b = (i * 104729) % 6011 / 6011; return `<circle cx="${(a * 60).toFixed(1)}" cy="${(b * 60).toFixed(1)}" r="${(.35 + (i % 5) * .13).toFixed(2)}" fill="${i % 2 ? '#fff' : '#3b1d2e'}" opacity="${i % 2 ? .3 : .13}"/>`; }).join('')}</pattern><pattern id="trama" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><circle cx="3.5" cy="3.5" r="1.7" fill="${INK}"/></pattern>`;
