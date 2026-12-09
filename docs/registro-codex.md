# Registro de delegaciones y revisiones con Codex

| Fecha | Tarea | Tipo | Iteraciones | Bugs reales encontrados por Codex |
|---|---|---|---|---|
| 2026-12-07 | Motor: tests unitarios (`lex.test.ts`) | Delegada | — | Ninguno |
| 2026-12-07 | Motor: port `lex.ts` y golden test | Revisada (adversarial) | 1 | `createLex()` capturaba `Math.random` al crearse (el original lo consulta en cada llamada); el golden no cubría los bordes de `wpick` |
| 2026-12-07 | Storage y estadísticas | Revisada (adversarial) | 1 | `at` infinito pasaba la validación (caso muy de borde) |
| 2026-12-07 | Preposiciones: datos en `src/data` y test del parser | Delegada | — | Ninguno (señaló 2 dudas de contenido) |
| 2026-12-07 | Preposiciones: parser y puntuación | Revisada (adversarial) | 1 | Ninguno |
| 2026-12-07 | Carcasa y pantallas estáticas (8 componentes) | Delegada | — | Salida con 2 errores de texto ("C collocations", buscador sin placeholder) corregidos por Claude |
| 2026-12-07 | Pantalla de test (`TestView.tsx`) | Delegada | — | Rechazada: teclado que se cerraba en Write, colores pegados entre tarjetas, animaciones y layout mal. Reescrita por Claude |
| 2026-12-07 | Historial y gráfica | Delegada | — | Válida; Claude limpió la interfaz de props |
| 2026-12-07 | Carcasa de la app | Revisada | 1 | Ninguno. Reportó caracteres corruptos: falso positivo (leyó con otra codificación) |
| 2026-12-07 | Práctica de preposiciones | Revisada (adversarial) | 1 | Ninguno. El "doble guardado" reportado no se reproduce (comprobado en navegador) |
| 2026-12-07 | Historial | Revisada | 1 (+1 fallida por el sandbox) | Ninguno aplicable: reportó registros antiguos sin `kind`/`scope`, que en la PWA no existen |
| 2026-12-07 | PWA, iconos y despliegue a GitHub Pages | Delegada | — | Válida sin cambios |
| 2026-12-07 | PWA y despliegue | Revisada | 1 | Ninguno: 3 avisos descartados (comprobado en navegador, instalable y offline bajo subcarpeta) |
| 2026-12-07 | Generador de collocations (`col.ts`) y golden test | Revisada (adversarial) | 1 | Ninguno |
| 2026-12-07 | Collocations: 5 componentes de interfaz | Delegada | — | Válida; Claude corrigió textos fijados a make/get/do (faltaban en el encargo), temporizadores y la respuesta que se perdía al volver al test |
| 2026-12-07 | Módulo Make / get / do (puntuación, guardado e historial) | Revisada (adversarial) | 1 | Ninguno. El "Enter avanza un test oculto" reportado no se reproduce: la pantalla se desmonta (comprobado en navegador) |
| 2026-12-07 | Módulo Give / make | Revisada | 1 | Ninguno |
| 2026-12-07 | Prueba del banco de frases: segundo filtro de 400 candidatas | Revisada | 1 | 8 descartes que Claude no hizo (varios discutibles); no detectó 57 de los de Claude y sus avisos de ambigüedad no son fiables |
| 2026-12-07 | Banco de frases: código del selector | Revisada (adversarial) | 1 | Ninguno |
| 2026-12-07 | Banco de frases: 172 con dos respuestas y muestra de 274 | Revisada | 1 | 2 aceptados ("hardly ever… several complaints", "at the opening night"); 2 de puntuación descartados porque vienen así de `referencia/` |
| 2026-12-07 | Comparación de razonamiento (`gpt-6-luna`, 120 frases con 23 errores puestos a propósito, una pasada) | Revisada | 1 | Sin ajustar: 21/23 y 32 avisos de más (6.743 tokens). Con `high`: 23/23 y 5 (11.361). Las filas anteriores son sin ajustar |
| 2026-12-07 | No / none / not: generador, puntuación y sesión | Revisada (adversarial, `high`) | 1 | Ningún bug. La prueba de equivalencia no cubría el repaso de falladas (añadido). Descartado: la preferencia `nn-mode` no se lee de la clave del artefacto (otro origen, y debe pasar por `src/storage/`) |
| 2026-12-07 | No / none / not: 5 componentes de interfaz | Delegada (`high`) | — | Válida; Claude solo quitó una duplicación |
| 2026-12-07 | No / none / not: tests del reducer | Delegada (`high`) | — | Válida sin cambios |
| 2026-12-07 | No / none / not: interfaz y conexión en la app | Revisada (`high`) | 1 | Ninguno |
| 2026-12-07 | No / none / not: tres correcciones de contenido pedidas por César | Revisada (adversarial, `high`) | 1 | Ninguno. Aviso de cobertura sin test de interfaz (comprobado en navegador; un test pediría una dependencia nueva) |
| 2026-12-08 | No / none / not: frases recombinadas para que tengan sentido | Revisada (`high`) | 1 | Ninguno: no ve frases sin sentido en las muestras |
| 2026-12-08 | Passive: tests de corrector y reducer | Delegada (`high`) | — | Válida sin cambios |
| 2026-12-08 | Passive: generador, corrector, puntuación y equivalencia | Revisada (adversarial, `high`) | 1 | Ningún bug. Descartado: `id` y `at` usan un solo `Date.now()` (el original, dos); sin efecto y como en los demás módulos |
| 2026-12-08 | Passive: 5 componentes de interfaz | Delegada (`high`) | — | Válida; faltaba en la ayuda el párrafo del agente que sobra (añadido por Claude) |
| 2026-12-08 | Passive: interfaz y conexión en la app | Revisada (`high`) | 1 | Ninguno |
| 2026-12-08 | Passive: tres mejoras de corrección aprobadas por César | Revisada (adversarial, `high`) | 1 | Ninguno |
| 2026-12-08 | Passive: frases recombinadas y muestra de 550 | Revisada (`high`) | 1 | Ninguno: no ve frases sin sentido. Descartado: devolver *every day* con *pay the workers* y *tomorrow* con *build* (en pasiva quedan raras; solo resta variedad) |
| 2026-12-08 | Passive: *has been recently replaced* | Revisada (adversarial, `high`) | 1 | Una línea de la prueba de equivalencia con un carácter de control en vez de `\b`: no probaba la variante (corregido) |
| 2026-12-08 | Reported speech: datos, generador, corrector, puntuación y equivalencia | Revisada (adversarial, `high`) | 1 | Ningún bug. Descartado: la ruta de *Ask Claude* (quitada por decisión de César) y el registro sin respuestas (lo filtra la sesión) |
| 2026-12-08 | Reported speech: 5 componentes, sesión, conexión en la app y tests | Delegada (`high`) | — | Válida sin cambios |
| 2026-12-08 | Reported speech: interfaz y conexión en la app | Revisada (`high`) | 1 | Ninguno |
| 2026-12-08 | Reported speech: corrección aprobada por César (A1, A2, A4, A5, A6, A8, A9 y C) | Revisada (adversarial, `high`) | 1 | Ningún bug; dos huecos de test (*lately*, *mom*), cerrados |
| 2026-12-08 | Reported speech: combinaciones sin sentido (244 opciones de complemento leídas) | Revisada (`high`) | 1 | Ningún bug. Una omisión: *When did … believe in ghosts?* (corregida) |
| 2026-12-08 | Rediseño: segunda opinión sobre diagnóstico y navegación (`diseno/propuestas.md`, `codex exec`, `high`) | Revisada | 1 | No hay código. Señaló que la regla de repaso no estaba bien definida, el solape Review/Progress y 4 matices del diagnóstico; descartadas 2 objeciones erróneas |
| 2026-12-08 | Rediseño paso 1: paleta, contraste, botones y accesibilidad común | Revisada (`high`) | 1 | Ninguno. No vio que la ventana de salir podía robar el foco a la casilla en Write Mode (detectado y corregido por Claude) |
| 2026-12-08 | Rediseño paso 2: pantalla de ejercicio única y corrección marcada | Revisada (`high`) | 1 | 2: cerrar con la primera respuesta a medio escribir la borraba sin preguntar; «Finish later» perdía lo escrito en collocations (corregidos) |
| 2026-12-08 | Rediseño paso 3: barra, portada, «atrás» y cálculo de progreso | Revisada (`high`) | 1 | Ningún bug de cálculo. 3 matices no aplicados: las tarjetas no se retoman (ya era así), «Continue» deduce categorías del historial (guardarlas es dato nuevo: preguntar a César), doble «atrás» en milisegundos |
| 2026-12-08 | Rediseño paso 4: Review y Progress | Revisada (adversarial, `high`) | 1 | Ninguno |
| 2026-12-08 | Rediseño paso 5 (parte 1): ajustes, tema y copia de seguridad | Revisada (adversarial, `high`) | 1 | 2 corregidos: en iPhone instalado la descarga puede no guardar (ahora menú Compartir); el tema restaurado no se aplicaba hasta recargar. Descartado: con datos ya dañados y sin espacio se renueva la copia `.bak`, igual que en el guardado normal |
| 2026-12-08 | Rediseño: «Finish later» en las tarjetas de preposiciones | Revisada (`high`) | 1 | Ninguno. Descartado: «ya no se puede guardar con 0 tarjetas pasadas» (antes tampoco: la ✕ descartaba directamente) |
| 2026-12-08 | Rediseño: repasos fuera de la media y «Continue» recuerda lo marcado | Revisada (adversarial, `high`) | 1 | Ningún error de cálculo. 3 límites no aplicados: carrera de milisegundos al arrancar; la selección restaurada de una copia se aplica al reabrir; sin selección guardada, collocations usa todos los verbos (el historial no los guarda) |
| 2026-12-08 | Rediseño: disposición tras probar en iPhone (opciones bajo la pregunta, avance al acertar, casilla, barra de botones, resultados) | Revisada (`high`) | 1 | Ninguno corregido. Descartado: con teclado físico, Enter adelanta tras acertar antes de los 1,3 s (es una pulsación voluntaria, como el antiguo «Next», y no avanza ni guarda dos veces) |
| 2026-12-08 | Rediseño paso 5 (parte 2): interfaz en español | Revisada (`high`) | 1 | Ninguno |
| 2026-12-09 | Autónoma A · punto 3: aviso de nueva versión (`useRegisterSW`, regla en `updateRule.ts`) | Revisada (`high`) | 1 | Ningún bug en la regla ni en el registro del SW. 1 corregido: el `setInterval` de comprobación no se cerraba (ahora hay uno solo) |
| 2026-12-09 | Autónoma A · punto 4: `persist()` una vez por dispositivo, recordatorio de copia (14 días / 20 tests) y pref `last-backup` (adversarial, `high`) | Revisada (`high`) | 1 | 1 corregido: la fecha de la copia se tomaba tras compartir (ahora al exportar). Descartados: dos guardados simultáneos del primer test pueden pedir `persist()` dos veces (es idempotente); reloj atrasado puede recordar de más (falla hacia el lado seguro). **Preferencia nueva `last-backup` en `PREF_NAMES`** (fecha de la última copia en ms): es una preferencia, no historial; no toca el formato de los tests ni la versión del archivo. Viaja en la copia como las demás y solo se restaura si el dispositivo no tiene una propia; la copia lleva la fecha de la copia anterior (se apunta al terminar de guardar), lo que hace que, al restaurar, el aviso salga antes, no después. La marca `persist-asked` queda fuera de `PREF_NAMES` a propósito: depende del dispositivo |
| 2026-12-09 | Autónoma A · punto 20: `React.lazy` por módulo de ejercicio (`lazyViews.ts`, ayuda aparte, `Loading`/`LoadError`). **JS principal: 554,71 kB (168,45 gzip) antes → 492,94 kB (149,74 gzip) después**; 14 trozos nuevos (cada módulo 7–9 kB, ayuda 20 kB). Precache: 18 → 33 entradas (656 → 673 KiB); comprobado que `sw.js` lista todos los trozos de `dist/assets` | Revisada (`high`) | 1 | 3 válidos, corregidos: la ayuda suspendida dejaba «atrás» sin capa (la ventana ya no es perezosa, solo su texto); el aviso de versión desaparecía mientras cargaba una vista; `LoadError` disfrazaba cualquier error de render de «no se pudo cargar» (ahora solo atrapa fallos de carga y relanza el resto) |
| 2026-12-09 | Autónoma B · punto 5: manifest completo (id, categories, orientation, theme/background = fondo claro, shortcuts Practise y Review con `?tab=` leído una vez al cargar en `startTab.ts`) | Revisada (`high`) | 1 | Sin bugs. Descartado: falta de prueba de integración con navegador real (pila de «atrás» bajo StrictMode y service worker en subruta): no se puede en Vitest; queda en «qué probar» |
