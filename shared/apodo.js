// Los apodos los ven otras personas: cortos, sin símbolos raros ni groserías.
const FEAS = ['mierda', 'puta', 'puto', 'verga', 'concha', 'culia', 'culia', 'weon', 'ctm', 'csm', 'maraca', 'maricon', 'pico', 'polla', 'coño', 'cono de', 'joder', 'cabron', 'pendej', 'zorra', 'perra', 'nazi', 'hitler', 'porno', 'sexo', 'pene', 'vagina', 'tetas', 'culo', 'violar', 'fuck', 'shit', 'bitch', 'dick', 'pussy', 'nigger', 'rape', 'cunt', 'asshole', 'penis'];
const EXACTAS = new Set(['pico', 'perra', 'zorra', 'maraca', 'concha', 'pene', 'culo', 'sexo', 'puto', 'puta', 'csm', 'ctm', 'dick', 'rape', 'polla', 'verga', 'tetas', 'penis']);
const plano = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a').replace(/5/g, 's').replace(/7/g, 't').replace(/[^a-z ]/g, '');
// «p u t a»: las letras sueltas seguidas se leen juntas
const junta = t => t.replace(/[._\-!¡?¿]+/g, ' ').replace(/(?:^|\s)((?:\S\s+)+\S)(?=\s|$)/g, (m, g) => ' ' + g.replace(/\s+/g, ''));
export const esFeo = t => { const p = plano(junta(t)), palabras = p.trim().split(/\s+/); return FEAS.some(f => EXACTAS.has(f) ? palabras.includes(f) : p.replace(/\s/g, '').includes(f.replace(/\s/g, ''))); };
/** Devuelve el apodo limpio (2 a 14 caracteres) o cadena vacía si no sirve. */
export function limpiarApodo(v) {
  const t = String(v ?? '').normalize('NFC').replace(/[^\p{L}\p{N} ._\-!¡?¿]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14).trim();
  return t.length >= 2 && /[\p{L}\p{N}]/u.test(t) && !esFeo(t) ? t : '';
}
