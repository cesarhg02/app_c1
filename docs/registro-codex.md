# Registro de delegaciones y revisiones con Codex

| Fecha | Tarea | Tipo | Iteraciones | Bugs reales encontrados por Codex |
|---|---|---|---|---|
| 2026-12-07 | Motor: tests unitarios (`lex.test.ts`) | Delegada | — | Ninguno |
| 2026-12-07 | Motor: port `lex.ts` y golden test | Revisada (adversarial) | 1 | `createLex()` capturaba `Math.random` al crearse (el original lo consulta en cada llamada); el golden no cubría los bordes de `wpick` |
| 2026-12-07 | Storage y estadísticas | Revisada (adversarial) | 1 | `at` infinito pasaba la validación (caso muy de borde) |
