/** Nombre del archivo de cada frase: cambia si cambia el texto, así nunca suena una frase vieja. */
export function idVoz(quien, texto) {
  let h = 0x811c9dc5; for (const b of new TextEncoder().encode(texto)) h = Math.imul(h ^ b, 0x01000193) >>> 0;
  return `${quien}-${h.toString(16).padStart(8, '0')}`;
}
