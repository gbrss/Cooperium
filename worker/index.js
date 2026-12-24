import { api, roomStub } from "./api.js";
import { whoami, profile } from "./account.js";
import { fail, sameOrigin } from "./util.js";
import { PERSONAJES } from "../shared/personajes.js";
import { CODIGO, aCodigo } from "../shared/palabras.js";
import { eq } from "drizzle-orm";
import { database } from "./db.js";
import { users } from "./schema.js";
import { clean } from "./limpieza.js";
export { Sala } from "./sala.js";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    try {
      if (url.pathname.startsWith("/api/")) return await api(request, env);
      const ws = url.pathname.match(/^\/ws\/([A-Z0-9]{3,13})$/);
      if (ws) {
        if (!sameOrigin(request)) return fail("Origen no permitido", 403);
        const u = await whoami(env, request); if (!u) return fail("Primero elige tu apodo", 401);
        const p = await profile(env, u), headers = new Headers(request.headers);
        headers.set("x-cooperium", encodeURIComponent(JSON.stringify({ id: u.id, nick: u.nick, code: u.code, char: u.char, casco: u.casco, broche: u.broche, estrellas: p.estrellas })));
        return await roomStub(env, ws[1]).fetch(new Request(request, { headers }));
      }
      return await page(request, env, url);
    } catch (error) {
      console.error(error); return fail("Error del servidor", 500);
    }
  },
  // Una vez al día se borra lo que ya no hace falta guardar
  async scheduled(event, env, ctx) { ctx.waitUntil(clean(env)); },
};

/** Sirve la página y deja la vista previa (Open Graph) con direcciones absolutas y el nombre de quien invita. */
async function page(request, env, url) {
  let asset = request, og = null;
  const room = url.pathname.match(/^\/sala\/([^/]{1,20})\/?$/), friend = url.pathname.match(/^\/amigo\/([A-Za-z0-9-]{6,8})\/?$/);
  if (room || friend) asset = new Request(new URL("/jugar/", url), { headers: request.headers });
  if (room) {
    const code = aCodigo(decodeURIComponent(room[1]));
    if (CODIGO.test(code)) { const i = await roomStub(env, code).info(); if (i.existe) og = { title: `${i.anfitrion ? i.anfitrion.nick + " te espera" : "Te esperan"} en la sala ${code}`, description: "Toca para subir a la nave: se juega en el navegador, sin instalar nada.", image: `/og/${i.anfitrion && PERSONAJES[i.anfitrion.char] ? i.anfitrion.char : "miga"}.jpg` }; }
  } else if (friend) {
    const db = await database(env), u = await db.select().from(users).where(eq(users.code, friend[1].toUpperCase().replace("-", ""))).get();
    if (u && !u.banned) og = { title: `${u.nick} quiere jugar contigo en Cooperium`, description: "Toca para agregarse como amigos y jugar juntos desde el navegador.", image: `/og/${PERSONAJES[u.char] ? u.char : "miga"}.jpg` };
  }
  const response = await env.ASSETS.fetch(asset); if (!response.headers.get("content-type")?.includes("text/html")) return response;
  const absolute = (p) => new URL(p, url.origin).href, set = (v) => ({ element: (e) => e.setAttribute("content", v) }), image = { element: (e) => e.setAttribute("content", absolute(og?.image || e.getAttribute("content"))) };
  let rw = new HTMLRewriter().on('meta[property="og:url"]', set(url.origin + url.pathname)).on('meta[property="og:image"]', image).on('meta[name="twitter:image"]', image).on('link[rel="canonical"]', { element: (e) => e.setAttribute("href", absolute(e.getAttribute("href"))) });
  if (og) rw = rw.on('meta[property="og:title"]', set(og.title)).on('meta[property="og:description"]', set(og.description)).on('meta[name="twitter:title"]', set(og.title)).on('meta[name="twitter:description"]', set(og.description));
  const out = rw.transform(response), headers = new Headers(out.headers); if (og) headers.set("cache-control", "no-cache");
  // Salas e invitaciones fuera de los buscadores, pero sin prohibirlas en robots.txt: algunas apps lo respetan y quedarían sin vista previa
  if (room || friend) headers.set("x-robots-tag", "noindex");
  return new Response(out.body, { status: response.status, headers });
}
