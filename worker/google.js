// Entrar con Google (OpenID Connect con código y PKCE).
// Solo pedimos «openid»: llega un identificador de la cuenta, sin nombre ni correo.
import { eq } from "drizzle-orm";
import { database, sign, sameText } from "./db.js";
import { users } from "./schema.js";
import { whoami, createUser, openSession, mergeInto } from "./account.js";
import { cookie, cookies, fail } from "./util.js";

export const googleReady = (env) => !!(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const random = () => b64(crypto.getRandomValues(new Uint8Array(32)));
const back = (request) => new URL("/api/google/vuelta", request.url).href;
const safePath = (p) => (/^\/(?![/\\])[\w\-/?=&.%]*$/.test(p || "") ? p : "/jugar/");
const go = (request, path, headers = {}) => new Response(null, { status: 302, headers: { location: new URL(path, request.url).href, "cache-control": "no-store", ...headers } });

export async function googleStart(request, env) {
  if (!googleReady(env)) return fail("El acceso con Google aún no está configurado", 503);
  const state = random(), verifier = random(), nonce = random(), to = safePath(new URL(request.url).searchParams.get("volver"));
  const data = [state, verifier, nonce, encodeURIComponent(to), Date.now()].join(".");
  const q = new URLSearchParams({ client_id: env.GOOGLE_CLIENT_ID, redirect_uri: back(request), response_type: "code", scope: "openid", state, nonce, code_challenge: b64(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier))), code_challenge_method: "S256", prompt: "select_account" });
  return go(request, `${env.GOOGLE_AUTH_URL || "https://accounts.google.com/o/oauth2/v2/auth"}?${q}`, { "set-cookie": cookie(request, "coop_g", `${data}.${await sign(env, "g|" + data)}`, 600) });
}

export async function googleBack(request, env) {
  const url = new URL(request.url), parts = (cookies(request).coop_g || "").split("."), mac = parts.pop() || "", clear = cookie(request, "coop_g", "", 0);
  const bad = (why) => go(request, `/jugar/?google=${why}`, { "set-cookie": clear });
  if (parts.length !== 5 || !sameText(mac, await sign(env, "g|" + parts.join(".")))) return bad("vencido");
  const [state, verifier, nonce, to, at] = parts;
  if (Date.now() - Number(at) > 600000 || !sameText(state, url.searchParams.get("state") || "")) return bad("vencido");
  if (url.searchParams.get("error") || !url.searchParams.get("code")) return bad("cancelado");
  const res = await fetch(env.GOOGLE_TOKEN_URL || "https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ code: url.searchParams.get("code"), client_id: env.GOOGLE_CLIENT_ID, client_secret: env.GOOGLE_CLIENT_SECRET, redirect_uri: back(request), grant_type: "authorization_code", code_verifier: verifier }) });
  if (!res.ok) { console.error("google token", res.status, (await res.text()).slice(0, 300)); return bad("error"); }
  // El token llega directo desde Google por HTTPS: basta con revisar que sea para nosotros y para este intento.
  let c; try { const p = (await res.json()).id_token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"); c = JSON.parse(atob(p + "=".repeat((4 - (p.length % 4)) % 4))); } catch { return bad("error"); }
  if (!["https://accounts.google.com", "accounts.google.com"].includes(c.iss) || c.aud !== env.GOOGLE_CLIENT_ID || c.exp * 1000 < Date.now() || c.nonce !== nonce || !c.sub) return bad("error");

  const db = await database(env), current = await whoami(env, request);
  let account = await db.select().from(users).where(eq(users.google, String(c.sub))).get(), isNew = false;
  if (account?.banned) return bad("bloqueada");
  if (account) { if (current && current.id !== account.id && !current.google) await mergeInto(env, current, account); }
  else if (current && !current.google) { await db.update(users).set({ google: String(c.sub) }).where(eq(users.id, current.id)); account = current; }
  else { account = await createUser(env, { nick: "Tripulante", google: String(c.sub) }); isNew = true; }
  const headers = new Headers({ location: new URL(decodeURIComponent(to) + (to.includes("%3F") ? "&" : "?") + (isNew ? "nuevo=1" : "entro=1"), request.url).href, "cache-control": "no-store" });
  headers.append("set-cookie", clear); headers.append("set-cookie", await openSession(env, request, account.id));
  return new Response(null, { status: 302, headers });
}
