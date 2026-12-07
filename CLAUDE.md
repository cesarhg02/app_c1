# App C1 — Instrucciones del proyecto

## Qué es
App de práctica para el examen Cambridge C1 English. Objetivo de esta fase: replicar como
PWA lo que ya existe en el artefacto de `referencia/` (index.html + 7 scripts). Nada de
funcionalidades nuevas hasta que la réplica esté terminada.

El artefacto tiene varios módulos: dependent prepositions (verbos, sustantivos y
adjetivos) con flip cards, make / get / do, give / make, passive voice, reported speech y
no / none / not, además de un historial de tests con gráfica. `lex.js` es un motor de
frases con un lenguaje de plantillas propio y `col.js` un generador de collocations que
usan varios módulos. Ese motor es la pieza crítica: pórtalo primero, con tests, y
comprueba que genera las mismas frases que el original.

Réplica módulo a módulo, empezando por la base común (motor, guardado e historial) y
dependent prepositions.

El dueño del proyecto es César. Háblale siempre en español.

## Stack (no lo cambies sin preguntar)
- Vite + React + TypeScript
- `vite-plugin-pwa` (instalable en el móvil y funcional sin conexión)
- Progreso guardado en el propio dispositivo (localStorage), siempre detrás de un
  módulo `src/storage/` para poder cambiar a IndexedDB o a un servidor más adelante
- Contenido y datos de cada módulo separados del código en `src/data/`. Las listas
  de datos en texto del artefacto (líneas con `¦`) pueden mantenerse en ese formato si
  convertirlas complica el motor
- Tests con Vitest
- Sin servidor, sin cuentas de usuario, sin analítica y sin servicios externos en esta fase

Pide permiso a César antes de añadir cualquier dependencia que no esté en esta lista.

## Roles
**Claude Code es el jefe del proyecto.** Decide la arquitectura y el modelo de datos,
divide el trabajo, revisa todo lo que entra y tiene la última palabra técnica.
**Codex es un ejecutor y revisor externo.** Su uso tiene un único fin: ahorrar cuota de
Claude en trabajo mecánico y aportar una segunda opinión. No es un compañero de debate.

### Qué se delega a Codex
Tareas acotadas y con especificación cerrada, por ejemplo:
- Componentes de interfaz y estilos a partir de una descripción concreta
- Tests unitarios de funciones ya diseñadas
- Conversión de datos (pasar el contenido del artefacto a los JSON de `src/data/`)
- Configuración repetitiva (PWA, manifest, iconos, scripts de package.json)
- Refactors mecánicos con instrucciones precisas

### Qué NO se delega
- Arquitectura, estructura de carpetas y modelo de datos
- El módulo `src/storage/` y cualquier cambio en el formato de los datos guardados
- Decisiones sobre el contenido del C1
- Cualquier cosa que no sepas especificar en pocas líneas: si no puedes escribir el
  encargo con claridad, todavía no está listo para delegarse

### Cómo delegar
Usa el subagente `codex:codex-rescue` del plugin. Si no está disponible, ejecuta
`codex exec` desde la terminal. Cada encargo debe incluir:
1. Objetivo en una frase
2. Archivos que puede crear o modificar (y ninguno más)
3. Criterios de aceptación comprobables (tests que deben pasar, comportamiento esperado)
4. Qué no debe tocar

Después de cada encargo, revisa el diff (`git diff`) y ejecuta los tests antes de
aceptarlo. No releas archivos enteros si el diff basta.

### Nivel de razonamiento
Todas las llamadas a Codex, tanto encargos como revisiones, van con razonamiento alto:
`codex exec -c model_reasoning_effort="high" …`. Si usas el plugin, comprueba que aplica ese
nivel; si no puedes, usa `codex exec`.

## Revisión con Codex (máximo 3 iteraciones)
Al cerrar cada funcionalidad, antes del commit, pide a Codex que la revise con
`/codex:review` (o en modo adversarial para storage y lógica de puntuación). Si los
comandos del plugin no están disponibles, usa `codex exec --sandbox read-only` con un
encargo de revisión.

- **Una iteración** = Codex revisa → Claude decide qué cambios aceptar y los aplica.
- Claude no está obligado a aceptar todo. Descarta lo que sea cosmético o contradiga
  este documento, y anota el motivo en una línea.
- **Límite estricto: 3 iteraciones por funcionalidad.** Si tras la tercera queda algún
  problema real sin resolver, para, no hagas el commit y explícale a César en pocas
  líneas qué falla y las dos posturas. Él decide.
- No se revisan cambios triviales (textos, estilos menores, renombrados).

Registra cada delegación y cada revisión en `docs/registro-codex.md` con una línea:
fecha, tarea, delegada o revisada, nº de iteraciones, qué bugs reales encontró Codex.
Sirve para medir si el apoyo de Codex compensa.

## Contenido
- La fuente del contenido es `referencia/`. No inventes frases, preposiciones, reglas
  ni explicaciones nuevas, y no modifiques los archivos de `referencia/`.
- Si detectas una entrada dudosa o incorrecta, no la corrijas por tu cuenta: anótala en
  `docs/dudas-contenido.md` para que la revise César.

## Forma de trabajar
- Antes de programar una funcionalidad, explica el plan en pocas líneas y espera el
  visto bueno de César solo si cambia algo de este documento o del modelo de datos.
- Commits pequeños, uno por funcionalidad terminada y revisada, con mensaje en español.
- **Hecho** significa: los tests pasan, `npm run build` funciona, la revisión de Codex
  está cerrada y el registro actualizado.
- Nada de secretos ni claves en el repositorio. Codex trabaja como máximo con permisos de
  escritura en esta carpeta, nunca con acceso total al sistema.
