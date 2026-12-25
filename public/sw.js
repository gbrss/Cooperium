// Deja a mano lo necesario para jugar en solitario sin conexión.
// Las páginas se piden primero a la red, así cada versión nueva llega de inmediato.
const CACHE = "cooperium-3", PAGINA = "/jugar/", VOZ = "/audio/voz/v2/";
const C = ["miga", "trigo", "aji", "boldo", "ola", "pomelo", "cielo", "nube"], de = (d, l) => l.map((n) => `/img/${d}/${n}.webp`);
const DIBUJOS = [...de("juego", ["nave", "cosas", "espacio", "cocina", "cocina-frente", "cocina-isla", "cocina-cosas", "cocina-afuera", "gorros", "lata", ...C]), ...de("tok", ["lata", ...C]), ...de("hab", C), ...C.flatMap((n) => [`/img/p/${n}.webp`, `/img/p/${n}-ojos.webp`, `/img/p/${n}-feliz.webp`]), "/img/p/lata.webp",
  ...de("escenas", ["valle", "quiebre", "plan", "despegue", "piedras", "apagon", "polizones", "remolino", "final", "tortuga", "fogones", "fila", "bajada", "gaviotas", "granolla", "finalcocina"]), ...de("tesoros", ["caracola", "cucharita", "estampilla", "grano", "tornillo", "cuchara", "pocillo", "batidor", "receta", "campanita"]), "/img/logo.webp", "/img/cafetera.webp", "/img/cafetera-quieta.webp", "/img/mundos/nave.webp", "/img/mundos/cocina.webp", "/img/tortuga.webp", ...de("platos", ["sopa", "crema", "guiso", "ensalada", "empanada", "pizza", "tomate", "zapallo", "lechuga", "cebolla", "masa"]), "/favicon.svg", "/manifest.webmanifest", "/iconos/192.png"];

async function prepara() {
  const cache = await caches.open(CACHE), vistos = new Set();
  const visita = async (ruta) => {
    if (vistos.has(ruta)) return; vistos.add(ruta);
    const r = await fetch(ruta, ruta === PAGINA ? { cache: "no-cache" } : {}); if (!r.ok) return; await cache.put(ruta, r.clone());
    if (!/html|css|javascript/.test(r.headers.get("content-type") || "")) return;
    const t = await r.text(), sigue = [...t.matchAll(/\/_astro\/[\w.@-]+\.(?:js|css|woff2)/g)].map((m) => m[0]); for (const m of t.matchAll(/["'(]\.\/([\w.@-]+\.(?:js|css|woff2))["')]/g)) sigue.push("/_astro/" + m[1]);
    await Promise.all(sigue.map((p) => visita(p).catch(() => {})));
  };
  await visita(PAGINA); for (let i = 0; i < DIBUJOS.length; i += 6) await Promise.all(DIBUJOS.slice(i, i + 6).map((p) => visita(p).catch(() => {})));
  if (!navigator.connection?.saveData) for (const n of ["menu", "nave", "apuro", "cocina", "prisa"]) await visita(`/audio/${n}.mp3`).catch(() => {}); // la música, al final y sin apuro
  if (navigator.connection?.saveData) return;
  const voces = await fetch(VOZ + "lista.json", { cache: "no-cache" }).then((r) => r.json()).catch(() => []);
  for (let i = 0; i < voces.length; i += 6) await Promise.all(voces.slice(i, i + 6).map((v) => visita(`${VOZ}${v}.mp3`).catch(() => {})));
}
addEventListener("install", (e) => { skipWaiting(); e.waitUntil(prepara().catch(() => {})); });
addEventListener("activate", (e) => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith("cooperium-") && k !== CACHE) await caches.delete(k); await clients.claim(); })()));

async function recorta(cache, max) { const l = (await cache.keys()).filter((r) => new URL(r.url).pathname.startsWith("/_astro/")); for (const v of l.slice(0, Math.max(0, l.length - max))) await cache.delete(v); }
addEventListener("fetch", (e) => {
  const { request: q } = e, u = new URL(q.url); if (q.method !== "GET" || u.origin !== location.origin || /^\/(api|ws)\//.test(u.pathname)) return;
  if (q.mode === "navigate") {
    if (!/^\/(jugar\/?)?$/.test(u.pathname)) return; // salas, panel y textos necesitan conexión
    e.respondWith((async () => { const cache = await caches.open(CACHE); try { const r = await fetch(q); if (r.ok && u.pathname === PAGINA) e.waitUntil(cache.put(PAGINA, r.clone())); return r; } catch (x) { const g = await cache.match(PAGINA); if (g) return u.pathname === "/" ? Response.redirect(PAGINA) : g; throw x; } })()); return;
  }
  if (q.headers.get("range") || !/^\/(_astro|img|audio|iconos)\//.test(u.pathname)) return;
  const fijo = u.pathname.startsWith("/_astro/"); // su nombre cambia con el contenido
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), g = await cache.match(u.pathname); if (g && fijo) return g;
    const nuevo = fetch(q).then(async (r) => { if (r.ok) { await cache.put(u.pathname, r.clone()); if (fijo) await recorta(cache, 60); } return r; }); if (!g) return nuevo; e.waitUntil(nuevo.catch(() => {})); return g;
  })());
});
