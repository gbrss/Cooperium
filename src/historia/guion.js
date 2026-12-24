// Capítulo 1. Cada cuadro: una lámina y lo que se dice. q = quién habla (sin q, narra el cuento).
export const GUION = {
  n1: { antes: [
    { e: 'valle', l: [{ t: 'En Cooperium, un hilo de luz une a todos los que se ayudan. Nace del corazón que cuida el valle.' }, { q: 'miga', t: '¡Y a mí me sale el más largo!' }, { q: 'trigo', t: 'Es que el mío está enredado con el tuyo.' }] },
    { e: 'quiebre', l: [{ t: 'Una noche, sin aviso, el corazón se partió en cinco. Cada fragmento salió volando hacia un lugar distinto.' }, { q: 'ola', t: '¡Cómo brillan! Digo... ¡qué terrible!' }] },
    { e: 'plan', l: [{ q: 'nube', t: 'El primero cayó en el Remolino, un agujero negro de café. Lo calculé. Dos veces.' }, { q: 'aji', t: '¿Y cómo llegamos? No tenemos nave.' }, { q: 'boldo', t: 'Mmf... Tenemos la cafetera de mi abuela.' }, { q: 'cielo', t: '¿Al espacio? Eso es pura altura.' }, { q: 'miga', t: '¡Yo voy primero!' }] },
    { e: 'despegue', l: [{ q: 'aji', t: 'Café a la caldera y la cafetera vuela. Si algo echa vapor, se le pega. Fácil.' }, { q: 'lata', t: 'Bip. Si me señalas una falla, voy yo.', solo: 1 }] },
  ], despues: [{ e: 'despegue', l: [{ q: 'miga', t: '¡Volamos! ¿Vieron? ¡Volamos!' }, { q: 'cielo', t: 'No miren abajo. Yo no estoy mirando abajo.' }] }] },
  n2: { antes: [{ e: 'piedras', l: [{ q: 'nube', t: 'Vienen piedras. Muchas. Alguien tiene que manejar el escudo.' }, { q: 'pomelo', t: 'El volante es mío. Esto se hace con estilo.' }, { q: 'boldo', t: 'Y si se abre una grieta, hay curitas gigantes en la caja roja.' }] }],
    despues: [{ e: 'piedras', l: [{ q: 'ola', t: '¡Guardé una piedra! Es mi favorita.' }, { q: 'aji', t: 'Esa misma nos hizo el hoyo.' }] }] },
  n3: { antes: [{ e: 'apagon', l: [{ q: 'trigo', t: '¿Soy yo o está muy oscuro?' }, { q: 'nube', t: 'Se cortaron los cables. Hacen falta dos: uno en cada punta, al mismo tiempo.' }, { q: 'miga', t: '¡Como nosotros dos!' }, { t: 'La luz pasa de un broche a otro. Mientras nadie suelte, no se corta.' }] }],
    despues: [{ e: 'apagon', l: [{ q: 'trigo', t: 'Me temblaba todo, pero no solté la punta.' }, { q: 'miga', t: 'Por eso eres el más valiente de los dos.' }] }] },
  n4: { antes: [{ e: 'polizones', l: [{ q: 'pomelo', t: 'Falta un detalle: ¿quién se comió la mitad de mi corbatín?' }, { q: 'ola', t: '¡Son pelusas del espacio! ¡Y tienen antenas!' }, { q: 'aji', t: 'Y muerden las cañerías. ¡Fuera todas!' }] }],
    despues: [{ e: 'polizones', l: [{ q: 'boldo', t: 'Mmf. Mmf mmf.' }, { q: 'nube', t: 'Dice que una se quedó a vivir en su tazón.' }] }] },
  n5: { antes: [{ e: 'remolino', l: [{ q: 'nube', t: 'Ahí está el Remolino. El fragmento gira justo en el centro.' }, { q: 'cielo', t: 'Es lo más alto que he estado. Y lo más hondo. A la vez.' }, { q: 'boldo', t: 'Respiren hondo. Cuando lleguemos, cada uno a su luz y nadie suelta.' }, { q: 'trigo', t: '¿Y si vamos todos juntos?' }, { q: 'miga', t: 'Todos juntos.' }] }],
    despues: [{ e: 'final', l: [{ t: 'El fragmento naranjo volvió a su lugar y el hilo brilló un poco más fuerte.' }, { q: 'cielo', t: 'Volé. ¡Volé! ...No se lo digan a nadie.' }, { q: 'ola', t: 'Miren abajo: algo echa humo.' }, { q: 'pomelo', t: 'Eso no es humo. Es sopa.' }, { t: 'Faltan cuatro fragmentos. El próximo huele a cebolla.' }] }] },
};
