# App C1 — Instrucciones del proyecto

## Qué es
App de práctica para el examen Cambridge C1 English, como PWA. La réplica del artefacto de
`referencia/` (index.html + 7 scripts) está terminada y publicada.

Módulos: dependent prepositions (verbos, sustantivos y adjetivos) con flip cards, make / get /
do, give / make, passive voice, reported speech y no / none / not, además de un historial de
tests con gráfica. El motor de frases (`lex`) y el generador de collocations (`col`) son la
pieza crítica: sus pruebas de equivalencia con el original deben seguir pasando.

El dueño del proyecto es César. Háblale siempre en español. No tiene conocimientos de diseño:
lleva tú la iniciativa y explícalo sin jerga.

## Fase actual: rediseño visual y de navegación
Encaminado a cómo será la app como producto. El diagnóstico y el detalle están en
`diseno/propuestas.md` y las maquetas en `diseno/maquetas/index.html`. Si ese documento
contradice este apartado, manda este.

### Decidido por César (8-12-2026)
- **Estilo:** dirección A «Card table», con la forma de corregir de B (tu respuesta y la buena
  con los cambios marcados). Marcar es solo presentación: no cambia qué se da por correcto.
- **Navegación:** barra inferior con tres pestañas, Practise · Review · Progress. Ajustes en un
  icono arriba. Los ejercicios, a pantalla completa y sin barra.
- **Progreso por módulo:** en vocabulario, porcentaje del contenido dominado y media de los 3
  últimos tests terminados. En gramática, solo la media.
- **«Dominado» (solo vocabulario):** cada tarjeta de dependent prepositions y cada collocation
  de make / get / do y give / make queda dominada al acertarla 3 veces seguidas. Si después se
  falla, vuelve a no dominada. Se calcula con el historial, sin cambiar lo que se guarda. Como
  en collocations no se guarda el orden dentro de un test, un test con algún fallo de esa
  collocation deja su racha a cero. Los aciertos de los dos modos de cada módulo suman juntos
  (supuesto de Claude, pendiente de que César lo corrija si no es así).
- **Repaso en passive y reported speech:** más adelante.
- **Idioma:** el usuario elige entre inglés y español. Se traduce todo menos los ejercicios:
  botones, menús, avisos, ayuda y explicaciones de reglas. Frases, respuestas, collocations,
  lista de palabras y ejemplos en inglés se quedan como están. El 8-12-2026 César
  decidió que las traducciones no necesitan su aprobación previa: se traduce por el sentido, no
  literalmente. Traducir es solo presentación: los nombres de
  regla que se guardan en el historial siguen en inglés.
- **Distribución:** de momento, web instalable. En el lanzamiento, Google Play y App Store: no
  tomes decisiones que lo dificulten. Empaquetarla (p. ej. Capacitor) se pide entonces.
- **Cobro:** gratis mientras César la prueba. El lanzamiento queda lejos: no diseñes nada de
  pagos.
- **Los repasos no cuentan** en la media de los 3 últimos tests.
- **«Continue»** (cambiado por César el 10-12-2026): la tarjeta de la portada solo sale cuando hay
  un ejercicio dejado a medias, lleva a ese ejercicio y desaparece al terminarlo o descartarlo. Ya
  no repite la última práctica. Lo marcado la última vez (categorías, tipos, verbos) se sigue
  recordando en la pantalla de cada módulo. El ejercicio a medias se guarda en el dispositivo y
  sigue ahí al reabrir la app (opción elegida por César); no es historial ni va en la copia.
- **Racha (10-12-2026):** una llama naranja con los días cortando su base; gris mientras hoy no
  cuente. Además de la general, una subracha de gramática y otra de vocabulario. Gris hasta que
  hoy cuente y mismas reglas en las tres son supuestos de Claude, pendientes de César.
- **Nombre y ajustes (10-12-2026):** el título es «English Practice», temporal. El botón de ajustes
  es solo el dibujo, sin círculo.
- **«Finish later»** también en las tarjetas de preposiciones.
- **Cuándo sale un fallo de Review:** en vocabulario, al quedar dominado (3 aciertos seguidos);
  en no / none / not, tras 2 tests seguidos en los que la regla aparece y no se falla.

### Orden de trabajo
1. Colores, letra y botones comunes, con los contrastes arreglados.
2. Pantalla de ejercicio única para los seis módulos.
3. Barra inferior, portada nueva y «atrás» del móvil.
4. Progress y Review.
5. Copia de seguridad, ajustes (incluido el idioma) y primer uso.
6. Icono, nombre y detalles de instalación.

Los textos nuevos de interfaz se escriben ya preparados para los dos idiomas. No cambies la
lógica de corrección, puntuación o guardado como parte del rediseño; si una pantalla lo
necesita, pregunta antes.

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
  ni explicaciones nuevas, y no modifiques los archivos de `referencia/`. Los textos de
  interfaz del rediseño (botones, menús, avisos) sí pueden ser nuevos.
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
