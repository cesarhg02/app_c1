# Dudas de contenido

Entradas del artefacto que parecen dudosas. No se han cambiado: las revisa César.

## Collocations (referencia/gm.js, `RAW`)

La PWA genera las mismas frases que el artefacto, incluidas estas.

- `make a recommendation`: `[a clear|several|a strong] recommendation[s]` pone siempre la *s* → "The museum might make a strong recommendations".
- `give someone a ring`: puede salir "I gave me a ring last night to say hello" y "Why don't you give you a ring?".
- `give someone a hard time`: puede salir "Don't give you a hard time, it wasn't your fault."
- `give someone a call`: el complemento `[when {s~be} free|later|tomorrow]` se combina con frases en pasado → "I heard that he gave me a call when he's free last week".

## Generador (referencia/col.js, `SH`)

- La forma `[decided|managed|tried|promised|finally managed|was hoping] to` no concuerda `was` con sujetos plurales → "My friends and I was hoping to make the final decision".

## Motor de frases (referencia/lex.js, `fixArt`)

- El nombre *Lucía* seguido de una palabra que empieza por vocal sale como **Lucían** ("by the time Lucían arrived"): la regla a/an trata la última *a* como un artículo porque la *í* no cuenta como letra.

## Dependent prepositions (referencia/index.html, `RAW`)

- `damaging [for]` (adjetivos): lo habitual es *damaging to*; con la lista actual, "to" cuenta como fallo.
- `consider sb/sth [as]` (verbos): *consider* normalmente va sin preposición (*consider him a friend*); "as" es discutible.
