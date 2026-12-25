// La portada: saludos, paisaje que se mueve, vitrina de personajes y una partida de muestra.
import { PERSONAJES, LISTA } from "../../shared/personajes.js";
import { PALABRAS } from "../../shared/palabras.js";
import R from "../datos/retratos.json";
import { toca, habla, despierta } from "../juego/sonido.js";
import { instala } from "./instalar.js";

const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)], quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
despierta();

/* Aparecen al llegar */
const ojo = new IntersectionObserver((l) => l.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("ve"); ojo.unobserve(e.target); } }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
$$("[data-ve]").forEach((e) => ojo.observe(e));
const heroe = $(".heroe"), barra = $("[data-barra]"); new IntersectionObserver(([e]) => barra.classList.toggle("ve", !e.isIntersecting && e.boundingClientRect.top < 0), { rootMargin: "-80px 0px 0px 0px" }).observe(heroe);

/* Cada personaje salta y suena con su nota: los ocho juntos son una marimba */
const NOTA = Object.fromEntries(["pomelo", "aji", "boldo", "miga", "trigo", "nube", "cielo", "ola"].map((c, i) => [c, i]));
$$(".per").forEach((b) => b.addEventListener("click", () => { toca("elige", { n: NOTA[b.dataset.c] }); habla(b.dataset.c, PERSONAJES[b.dataset.c].cita, { canal: "ficha" }); b.classList.remove("alegre"); void b.offsetWidth; b.classList.add("alegre"); clearTimeout(b.t); b.t = setTimeout(() => b.classList.remove("alegre"), 1100); }));
if (!quieto) setInterval(() => { if (document.hidden || scrollY > innerHeight * 0.7) return; const l = $$(".per:not(.alegre)"), b = l[Math.floor(Math.random() * l.length)]; b.classList.add("alegre"); setTimeout(() => b.classList.remove("alegre"), 1100); }, 3800);

/* Profundidad: el paisaje se corre con el puntero y con el desplazamiento */
if (!quieto) {
  let x = 0, y = 0, mx = 0, my = 0, en = false; const paso = () => { x += (mx - x) * 0.07; y += (my - y) * 0.07; heroe.style.setProperty("--px", x.toFixed(4)); heroe.style.setProperty("--py", y.toFixed(4)); if (Math.abs(mx - x) + Math.abs(my - y) > 0.002) requestAnimationFrame(paso); else en = false; }, va = () => { if (!en) { en = true; requestAnimationFrame(paso); } };
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) heroe.addEventListener("pointermove", (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; va(); });
  addEventListener("scroll", () => { if (scrollY < innerHeight * 1.2) heroe.style.setProperty("--s", scrollY.toFixed(0)); }, { passive: true });
}

/* Vitrina de personajes */
const el = $("[data-elige]"), caja = ([a, b, w, h], r) => `left:${(a / r.w) * 100}%;top:${(b / r.h) * 100}%;width:${(w / r.w) * 100}%;height:${(h / r.h) * 100}%`;
function elige(c, foco) {
  const P = PERSONAJES[c], r = R[c]; el.style.cssText = `--bg:${P.bg};--deep:${P.deep};--c:${P.c}`; $("[data-hogar]").src = `/img/hab/${c}.webp`;
  $("[data-quien]").innerHTML = `<span class="retrato salta alegre" style="aspect-ratio:${r.w}/${r.h}"><img src="/img/p/${c}.webp" alt="${P.n}, ${P.animal.toLowerCase()}" width="${r.w}" height="${r.h}"><img class="ojos" src="/img/p/${c}-ojos.webp" alt="" style="${caja(r.ojos, r)}"><img class="feliz" src="/img/p/${c}-feliz.webp" alt="" style="${caja(r.feliz, r)}"></span>`; setTimeout(() => $("[data-quien] .retrato")?.classList.remove("alegre"), 900);
  $("[data-nombre]").textContent = P.n; $("[data-animal]").textContent = P.animal; $("[data-lema]").textContent = P.a; $("[data-hab]").innerHTML = `<b>${P.hab}:</b> ${P.habT}`; $("[data-debil]").innerHTML = `<b>Su debilidad:</b> ${P.debil}`;
  $$("[role=radio]", el).forEach((b) => { const on = b.dataset.c === c; b.setAttribute("aria-checked", on); b.tabIndex = on ? 0 : -1; if (on && foco) b.focus(); });
}
$$("[role=radio]", el).forEach((b, i) => { b.tabIndex = i ? -1 : 0; b.addEventListener("click", () => { toca("elige", { n: i }); habla(b.dataset.c, PERSONAJES[b.dataset.c].cita, { canal: "ficha" }); elige(b.dataset.c); }); b.addEventListener("keydown", (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); const n = (i + d + 8) % 8; toca("elige", { n }); elige(LISTA[n], true); } }); });

/* La palabra de la sala va cambiando */
const pal = $("[data-palabra]"), muestra = ["TORTUGA", "PIANO", "VOLCÁN", "MANZANA", "COMETA", "PINGÜINO"].filter((p) => PALABRAS.length); let k = 0;
if (!quieto) setInterval(() => { if (document.hidden) return; pal.classList.add("va"); setTimeout(() => { pal.textContent = muestra[++k % muestra.length]; pal.classList.remove("va"); }, 220); }, 2600);

/* La partida de muestra se carga solo si la persona llega hasta ahí */
for (const cv of document.querySelectorAll("[data-demo]")) {
  const marco = cv.closest(".marco"), T = (q) => marco.querySelector(`[data-${q}]`), t = { avance: T("avance"), icono: T("icono"), casco: T("casco"), presion: T("presion") }; let D;
  const pinta = (V) => { t.avance.style.width = t.icono.style.left = V.avance / 10 + "%"; t.casco.style.transform = `scaleX(${V.casco / 100})`; if (t.presion) t.presion.style.transform = `scaleX(${V.presion / 100})`; };
  const cerca = new IntersectionObserver(async ([e]) => {
    if (!e.isIntersecting || D || navigator.connection?.saveData) return; cerca.disconnect(); const { Demo } = await import("./demo.js"); D = new Demo(cv, cv.dataset.demo, pinta);
    await D.cargar(); marco.classList.add("viva"); new IntersectionObserver(([v]) => D.corre(v.isIntersecting && !document.hidden), { threshold: 0.05 }).observe(cv); document.addEventListener("visibilitychange", () => D.corre(!document.hidden && cv.getBoundingClientRect().top < innerHeight && cv.getBoundingClientRect().bottom > 0));
  }, { rootMargin: "500px 0px" }); cerca.observe(cv);
}

instala($("[data-instalar]"), $("[data-iphone]"));
