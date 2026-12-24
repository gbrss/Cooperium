// Instalar como app. Android y computador lo ofrecen con un botón; en iPhone hay que hacerlo a mano desde Compartir.
let pide = null; const oyen = new Set();
export const instalada = () => matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: fullscreen)").matches || navigator.standalone === true;
export const esIphone = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
if (typeof window !== "undefined") { addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); pide = e; oyen.forEach((f) => f()); }); addEventListener("appinstalled", () => { pide = null; oyen.forEach((f) => f()); }); }
export const puede = () => !instalada() && !!pide;
export async function abre() { if (!pide) return false; const p = pide; pide = null; await p.prompt(); const r = await p.userChoice.catch(() => null); oyen.forEach((f) => f()); return r?.outcome === "accepted"; }
export const alCambiar = (f) => { oyen.add(f); return () => oyen.delete(f); };
/** Muestra el botón o la explicación que corresponda a este equipo. */
export function instala(boton, nota) { const pinta = () => { boton.hidden = !puede(); nota.hidden = instalada() || !esIphone(); }; pinta(); alCambiar(pinta); boton.addEventListener("click", abre); }
