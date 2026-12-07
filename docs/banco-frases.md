# Banco de frases de collocations

Aprobado por César el 2026-12-07. Make / get / do y Give / make ya no generan frases al jugar:
las sacan de `src/data/bank/`. Es una desviación deliberada del artefacto.

- 1141 frases en Make / get / do (77 collocations) y 947 en Give / make (66). Mínimo 6 por
  collocation, máximo 15.
- Todas salen del generador sin retocar: `bank.test.ts` falla si alguna no está entre las
  candidatas de `candidates.ts`. Claude las filtró; Codex revisó una muestra.
- 172 frases admiten un segundo verbo (tercer campo de la línea). Las dudosas están en
  `dudas-contenido.md`.
- Las fichas de verbo filtran por el verbo propio de la collocation, no por las alternativas.

## Cambiar el banco

Para quitar una frase, borra su línea. Para admitir otro verbo, añádelo al final de la línea
(`1|She {V} …|get`). Para añadir frases, tienen que salir de `candidates.ts`.

Si cambia el generador, las listas o el filtro de `candidates.ts`, las candidatas cambian y la
prueba señala las frases que ya no existen.

## Límite

Filtrar no añade variedad: con 6 a 15 frases por collocation, quien practique mucho acabará
reconociéndolas.
