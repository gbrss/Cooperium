// Panel de administración. Todo texto que viene de la gente se pone como texto, nunca como HTML.
import { NIVELES, LISTA_MUNDOS, mundoDe } from "../../shared/mundos.js";

const $ = (s) => document.querySelector(s), vista = $("#vista");
const h = (t, p = {}, ...c) => { const e = document.createElement(t); for (const [k, v] of Object.entries(p)) if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else if (k === "class") e.className = v; else if (v !== false && v != null) e.setAttribute(k, v === true ? "" : v); e.append(...c.flat().filter((x) => x != null && x !== false)); return e; };
async function pide(ruta, datos) { const r = await fetch("/api/admin" + ruta, datos === undefined ? {} : { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(datos) }), j = await r.json().catch(() => ({})); if (r.status === 401 && ruta !== "/entrar") muestra(false); if (!r.ok) throw new Error(j.error || "No se pudo completar"); return j; }
const reloj = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`, fecha = (t) => new Date(t).toLocaleString("es-CL", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }), num = (n) => Number(n || 0).toLocaleString("es-CL"), nivel = (k) => NIVELES[k] ? (mundoDe(k).id === "cocina" ? "Cocina · " : "Nave · ") + (NIVELES[k].n ? `${NIVELES[k].n}. ` : "") + NIVELES[k].titulo : k;
const btn = (t, f, c = "") => h("button", { type: "button", class: "btn chico " + c, onclick: f }, t);
/** Pide un segundo toque antes de borrar. */
const seguro = (t, f) => { let s; const b = btn(t, () => { if (s) return f(); s = setTimeout(() => { s = 0; b.textContent = t; }, 3500); b.textContent = "¿Seguro?"; }, "rojo"); return b; };
const vacio = (t) => h("p", { class: "nada-hay" }, t);

const V = {
  async resumen() {
    const r = await pide("/resumen"), hoy = Math.floor(Date.now() / 864e5), m = new Map(r.dias.map((d) => [Number(d.d), Number(d.n)])), D = Array.from({ length: 14 }, (_, i) => hoy - 13 + i), top = Math.max(1, ...D.map((d) => m.get(d) || 0)); punto(r.sinLeer);
    const cifra = (n, t) => h("div", {}, h("b", {}, num(n)), h("span", {}, t)), orden = LISTA_MUNDOS.flatMap((m) => [...m.orden, m.libre]), filas = [...r.niveles].sort((a, b) => orden.indexOf(a.nivel) - orden.indexOf(b.nivel) || (a.modo < b.modo ? 1 : -1));
    return [h("div", { class: "cifras" }, cifra(r.linea, "en línea ahora"), cifra(r.hoy, "jugaron hoy"), cifra(r.gente, "personas en total"), cifra(r.google, "con cuenta de Google"), cifra(r.partidas, "partidas terminadas"), cifra(r.semana, "en los últimos 7 días")),
      h("h2", {}, "Partidas por día"), h("div", { class: "dias", role: "img", "aria-label": "Partidas de los últimos 14 días" }, D.map((d) => { const n = m.get(d) || 0; return h("div", {}, h("span", { style: `height:${(n / top) * 82}%` }, n ? h("b", {}, String(n)) : null), h("small", {}, new Date(d * 864e5).toLocaleDateString("es-CL", { day: "numeric", month: "numeric", timeZone: "UTC" }))); })),
      h("h2", {}, "Cómo les va en cada misión"), filas.length ? h("div", { class: "tabla" }, h("table", {}, h("thead", {}, h("tr", {}, h("th", {}, "Misión"), h("th", {}, "Modo"), ...["Partidas", "Ganadas", "Tiempo", "Casco o paciencia", "A bordo"].map((t) => h("th", { class: "n" }, t)))), h("tbody", {}, filas.map((f) => h("tr", {}, h("td", {}, nivel(f.nivel)), h("td", {}, f.modo === "solo" ? "Solitario" : "Equipo"), ...[num(f.n), NIVELES[f.nivel]?.libre ? "" : Math.round((f.ganadas / f.n) * 100) + " %", reloj(Number(f.seg)), num(f.casco) + " %", String(f.gente).replace(".", ",")].map((t) => h("td", { class: "n" }, t))))))) : vacio("Todavía no hay partidas.")];
  },
  async personas(q = "") {
    const { gente } = await pide("/gente?q=" + encodeURIComponent(q)), campo = h("input", { class: "campo", placeholder: "Apodo o código de amigo", value: q, "aria-label": "Buscar persona" });
    return [h("form", { class: "buscar", onsubmit: (e) => { e.preventDefault(); abre("personas", campo.value); } }, campo, h("button", { class: "btn chico" }, "Buscar")),
      gente.length ? h("ul", { class: "filas" }, gente.map((g) => h("li", { class: g.bloqueada ? "mal" : "" }, h("img", { src: `/img/tok/${g.char}.webp`, alt: "" }), h("span", {}, h("b", {}, g.nick), h("small", {}, `${g.codigo} · ${num(g.partidas)} partidas · ${g.google ? "con Google" : "sin cuenta"} · visto ${fecha(g.visto)}`)),
        btn("Cambiar apodo", async () => { const n = prompt("Nuevo apodo para " + g.nick, "Tripulante"); if (n) { try { await pide("/gente", { id: g.id, nick: n }); abre("personas", q); } catch (e) { alert(e.message); } } }, "uva"), g.bloqueada ? btn("Desbloquear", async () => { await pide("/gente", { id: g.id, bloqueada: false }); abre("personas", q); }, "agua") : seguro("Bloquear", async () => { await pide("/gente", { id: g.id, bloqueada: true }); abre("personas", q); })))) : vacio("Nadie con ese apodo.")];
  },
  async partidas() { const { partidas } = await pide("/partidas"); return [partidas.length ? h("ul", { class: "filas" }, partidas.map((p) => h("li", {}, h("span", {}, h("b", {}, nivel(p.level)), h("small", {}, `${p.team} · ${fecha(p.at)}`)), h("span", { style: "flex:0 1 auto" }, NIVELES[p.level]?.libre ? `${num(p.km)} ${mundoDe(p.level).unidad}` : p.won ? `Ganada, ${p.stars} de 3 estrellas` : "Perdida", h("small", {}, `${reloj(p.secs)} · ${mundoDe(p.level).id === "cocina" ? "paciencia" : "casco"} ${p.hull} % · ${p.mode === "solo" ? "con Lata" : p.players + " a bordo"}`))))) : vacio("Todavía no hay partidas.")]; },
  async marcas() { const { marcas } = await pide("/marcas"); return [marcas.length ? h("ul", { class: "filas" }, marcas.map((m, i) => h("li", {}, h("b", {}, String(i + 1)), h("span", {}, h("b", {}, m.team), h("small", {}, `${nivel(m.level)}: ${num(m.km)} ${mundoDe(m.level).unidad} en ${reloj(m.secs)} · ${fecha(m.at)}`)), seguro("Borrar", async () => { await pide("/marcas", { id: m.id }); abre("marcas"); })))) : vacio("Aún no hay marcas.")]; },
  async mensajes() {
    const { mensajes } = await pide("/mensajes"); punto(mensajes.filter((m) => !m.leido).length);
    return [mensajes.length ? h("ul", { class: "filas" }, mensajes.map((m) => h("li", { class: m.leido ? "" : "nuevo" }, h("span", {}, h("p", {}, m.texto), h("small", {}, `${m.nick || "Sin cuenta"} · ${m.contacto || "no dejó contacto"} · ${fecha(m.at)}`)), !m.leido && btn("Leído", async () => { await pide("/mensajes", { id: m.id }); abre("mensajes"); }, "agua"), seguro("Borrar", async () => { await pide("/mensajes", { id: m.id, borrar: true }); abre("mensajes"); })))) : vacio("No hay mensajes.")];
  },
};
function punto(n) { const i = $("nav [data-v=mensajes] i"); i.hidden = !Number(n); i.textContent = n; }
let turno = 0;
async function abre(v, ...a) { const t = ++turno; document.querySelectorAll("#panel nav button").forEach((b) => b.dataset.v === v ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current")); try { const c = await V[v](...a); if (t === turno) vista.replaceChildren(...c); } catch (e) { if (t === turno) vista.replaceChildren(vacio(e.message)); } }
function muestra(on) { $("#entrar").hidden = on; $("#panel").hidden = !on; $("#salir").hidden = !on; }

$("#panel nav").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) abre(b.dataset.v); });
$("#entrar").addEventListener("submit", async (e) => { e.preventDefault(); const f = e.currentTarget, m = f.querySelector(".aviso-f"); m.textContent = ""; try { await pide("/entrar", { clave: f.clave.value }); f.reset(); muestra(true); abre("resumen"); } catch (x) { m.textContent = x.message; } });
$("#salir").addEventListener("click", async () => { await pide("/salir", {}); vista.replaceChildren(); muestra(false); });
fetch("/api/admin/resumen").then((r) => { if (r.ok) { muestra(true); abre("resumen"); } });
