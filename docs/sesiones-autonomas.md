# Sesiones autónomas

## A · 2026-12-09 (rama `lanzamiento/autonomo`, sin push ni cambios en `master`)

### Qué se ha hecho
1. **Punto 36 · dependencias de workbox.** No se quitan: `vite-plugin-pwa@2.0.0` las exige como dependencias *peer* y el aviso de versión usa `workbox-window`. Anotado en `docs/decisiones-pendientes.md`.
2. **Punto 30 · Dependabot.** `.github/dependabot.yml` con revisión semanal de npm y de GitHub Actions, agrupando las actualizaciones menores y parches.
3. **Punto 3 · aviso de versión nueva.** «New version available · Update» / «Hay una versión nueva · Actualizar» con `useRegisterSW`. No sale con un test en pantalla ni dejado a medias. Comprobación cada hora con la app abierta. `injectRegister` pasa a `false` (el registro lo hace el propio hook; ya no se genera `registerSW.js`). Regla probada en `src/app/updateRule.test.ts`.
4. **Punto 4 · copia de seguridad.** Se pide `navigator.storage.persist()` la primera vez que se guarda un test (una sola vez por dispositivo). Aviso en Progress a los 14 días o 20 tests desde la última copia, con botón «Save a copy / Guardar copia». Preferencia nueva `last-backup` en `PREF_NAMES` (no es historial; explicado en el registro). En Ajustes se ve la fecha de la última copia. Reglas probadas en `backupRule.test.ts`, `persist.test.ts` y `storage.test.ts`.
5. **Punto 20 · JavaScript dividido.** Cada pantalla de ejercicio y la ayuda se cargan al abrirlas, con «Loading…» y, si falla la descarga, aviso con «Try again». JS principal: **554,71 kB → 492,94 kB** (gzip 168,45 → 149,74). Todos los trozos están en el precache del service worker.

### Commits (rama `lanzamiento/autonomo`)
- `daf758b` Punto 36: workbox-build y workbox-window se mantienen
- `54eefcf` Punto 30: Dependabot semanal
- `7f7ab46` Punto 3: aviso de nueva versión
- `f16bd28` Punto 4: almacenamiento persistente y recordatorio de copia
- `7a37bc5` Punto 20: JavaScript dividido por módulo

Tests: 226 archivos, 1974 pruebas en verde; `npm run build` correcto. Revisión de Codex (`high`) hecha en las tareas 3, 4 y 5; está en `docs/registro-codex.md`.

### Lo que César debe probar en el móvil
No se ha podido probar en un navegador real: todo lo siguiente está comprobado solo con tests y con el build.
1. **Sin conexión.** Abre la app con datos, pon el móvil en modo avión, cierra la app del todo y vuelve a abrirla. Entra en los seis módulos y en la ayuda de cada uno: ninguno debe quedarse en «Loading…» ni mostrar «Try again».
2. **Carga normal.** Al abrir un módulo por primera vez, el «Loading…» debería ser casi imperceptible.
3. **Aviso de versión.** Tras publicar la siguiente versión (la primera con esto es transición normal, no saldrá aviso): abrir la app instalada, esperar o volver a ella, y comprobar que sale el aviso arriba en Practise / Review / Progress / Ajustes. Con un test a medias (o dejado con «Finish later») no debe salir. Al pulsar «Update» la app se recarga.
4. **Recordatorio de copia.** Para verlo sin esperar: hacer 20 tests (o cambiar la fecha del móvil 15 días adelante con al menos un test nuevo) y abrir Progress. Pulsar «Guardar copia»: en iPhone sale el menú Compartir; el aviso desaparece. Ajustes debe mostrar la fecha. Cancelar el menú Compartir no debe apuntar ninguna fecha.
5. **Almacenamiento persistente.** No se ve a simple vista; en Chrome de escritorio: DevTools → Application → Storage, «Persistent storage». Firefox puede preguntar una vez.

### Pendiente
- Activar en la web de GitHub, a mano: Dependabot alerts, Dependabot security updates, Secret scanning y Push protection (`docs/decisiones-pendientes.md`).
- Decidir si se divide también el motor y los bancos de frases (unos 100 kB más): requiere separar datos de portada y de ejercicio y pruebas nuevas.
- Revisar y confirmar las decisiones conservadoras de `docs/decisiones-pendientes.md` (aviso que espera a ejercicios a medias, reglas del recordatorio).
- Fusionar la rama a `master` (lo que dispara el despliegue) queda en manos de César.

## B · 2026-12-09 (rama `lanzamiento/autonomo`, sin push ni cambios en `master`)

### Qué se ha hecho
1. **Nombre en un solo sitio.** `src/app/brand.ts` guarda nombre, nombre corto, descripción, descripción larga (`summary`) y color del tema. Lo leen el manifest y las etiquetas de `index.html` (vía `vite.config.ts`) y la cabecera de la portada. Sigue siendo «C1 English practice»; el día que haya nombre se cambia ahí y se vuelve a ejecutar `node scripts/make-og-image.mjs`. Un cambio visible: en español, la cabecera de la portada decía «Inglés C1» y ahora dice el nombre de marca (un nombre propio no se traduce).
2. **Punto 5 · manifest.** `id`, `categories: ["education"]`, `orientation: portrait`, `theme_color` y `background_color` iguales al fondo del tema claro (`#f2f0eb`, como pedía el plan), y dos accesos directos (**Practise** y **Review**) al mantener pulsado el icono. La app no tenía URL por pestaña, así que se añadió el parámetro `?tab=practise|review|progress` (`src/app/startTab.ts`): se lee una sola vez al cargar y se quita de la barra de direcciones. Con tests.
3. **Punto 31 · `public/404.html`.** Mismo aspecto básico (colores claro/oscuro de `global.css`), en inglés y español, con botón a la portada (`./`). Sin recursos por ruta: se sirve desde cualquier dirección. El service worker no la guarda (`globIgnores`); las direcciones desconocidas caen en `index.html` como antes.
4. **Punto 32 · compartir y buscadores.** `description`, `og:type`, `og:title`, `og:description`, `og:image` (`./og-image.png`, relativa, con tamaño y texto alternativo) y `twitter:card=summary_large_image`. La imagen de **1200 × 630** (tarjetas del icono + nombre + descripción, con texto de verdad) la genera `scripts/make-og-image.mjs` sin dependencias, con una fuente de trazos propia (mayúsculas, números y `. , -`). Si el nombre lleva una letra que no tiene, falla con un mensaje claro. No entra en el precache.

### Commits (rama `lanzamiento/autonomo`)
- `c53573b` Nombre de la app en un solo sitio
- `494d323` Punto 5: manifest completo y accesos directos
- `2b92053` Punto 31: página 404
- `a85f3cb` Punto 32: meta, Open Graph, twitter:card e imagen

Tests: 33 archivos, 258 pruebas en verde (`npx vitest run --dir src`); `npm run build` correcto (precache sigue en 33 entradas). Revisión de Codex (`high`) en las tareas 2, 3 y 4 en `docs/registro-codex.md`: ningún bug en la lógica; 1 corregido en el script de la imagen.

**Aviso sobre cómo ejecutar los tests:** `npx vitest run` a secas (y `vitest run src`) recoge también los tests de `.claude/worktrees/*` (unos 10 archivos duplicados de las copias de trabajo). Tarda más de 10 minutos y las pruebas «golden» de pv/rs/col superan su límite de tiempo por la carga: no es un fallo real. Usa `npx vitest run --dir src` (unos 100 s).

### Lo que César debe probar
Nada de esto se ha podido probar en un móvil real:
1. **Accesos directos (Android, Chrome).** Reinstala la app (o espera a que se actualice) y mantén pulsado el icono: deben salir «Practise» y «Review», y abrir su pestaña. En iPhone no hay accesos directos del manifest.
2. **Parámetro de arranque.** Abre `…/?tab=review` en el navegador: debe abrir Review y la barra de direcciones debe quedar sin el parámetro. Con un valor raro (`?tab=xyz`) abre Practise como siempre. Prueba que «atrás» sigue funcionando igual.
3. **404.** Abre una dirección que no exista (`…/no-existe`): debe verse la página con el botón a la portada.
4. **Compartir.** Pega el enlace en WhatsApp. Ojo: con `og:image` relativa, WhatsApp, Facebook y X **no** mostrarán la imagen hasta que haya dominio (piden una dirección absoluta). Es lo esperado hoy.
5. **Imagen.** Mira `public/og-image.png`: texto legible, tarjetas bien colocadas.

### Pendiente
- **Capturas del manifest (`screenshots`).** Necesitan capturas reales del móvil o una dependencia para sacarlas (p. ej. un navegador automatizado), y las dos cosas están fuera de esta sesión. Sin ellas, Chrome muestra el cuadro de instalación sencillo en vez del enriquecido.
- **Con dominio:** poner `og:image` (y `og:url`) con URL absoluta; crear `sitemap.xml` y `robots.txt` con la dirección real; dar de alta el sitio en Google Search Console (punto 32 del plan).
- **Con nombre definitivo:** cambiar `src/app/brand.ts`, ejecutar `node scripts/make-og-image.mjs`, y revisar `lang`, el icono y las capturas.
- Fusionar la rama a `master` (lo que dispara el despliegue) queda en manos de César.

## C · 2026-12-09 (rama `lanzamiento/autonomo`, sin push ni cambios en `master`)

### Qué se ha hecho
1. **Punto 6 · guía de instalación.** Si la app no está instalada, en la portada sale una tarjeta que se cierra con × y no vuelve en 30 días. En Chrome/Android lleva un botón «Install» (se guarda `beforeinstallprompt`); en Safari de iPhone/iPad, «Compartir → Añadir a pantalla de inicio», el aviso de los 7 días y una ventana con los tres pasos dibujados; en otros navegadores de iOS, que se abra en Safari. En Ajustes hay un apartado fijo «Install the app / Instala la app». Con tests ya guardados en iPhone, avisa de guardar antes una copia, porque la app instalada puede empezar vacía.
2. **Punto 7 · primer uso.** Tres pantallas que se saltan con «Skip»: idioma, para qué sirve cada pestaña y que el progreso está solo en el dispositivo y conviene hacer copias. Salen solo sin historial. El «atrás» del móvil vuelve a la pantalla anterior y en la primera sale de la app. Con «reducir movimiento» no hay animación.

Dos preferencias nuevas, `install-dismissed` y `first-use`: son del dispositivo, no viajan en la copia y no cambian el formato del historial.

### Commits (rama `lanzamiento/autonomo`)
- `de0b45b` Punto 6: guía de instalación
- `0a3720d` Punto 7: primer uso
- y el de este informe

### Comprobado
- 35 archivos, 277 pruebas en verde (`npx vitest run --dir src`); `npm run build` correcto.
- Revisión de Codex (`high`) en las dos tareas, y los tests de la detección delegados a Codex (`docs/registro-codex.md`). Ningún bug.
- En Edge sin ventana, imitando iPhone (Safari y Chrome) y Android, 44 comprobaciones: tarjeta, botón, cierre y vuelta a los 31 días, pasos, «atrás», primer uso, pantalla de 360 × 640. **No es un móvil real**, y la señal de instalación de Android fue simulada.

### Qué probar
Nada de esto está publicado: para verlo en el móvil hay que publicarlo (fusionar a `master`). Tu app ya instalada tiene historial, así que no verá las pantallas de primer uso. **No borres los datos del sitio** para verlas: usa una pestaña privada.

**iPhone**
1. Safari, pestaña privada: salen las tres pantallas. Elige «Español», avanza, vuelve atrás (botón y gesto) y termina.
2. Después sale la tarjeta. Abre «Ver los pasos» y compara los nombres con los de tu iPhone («Compartir», el botón •••, «Añadir a pantalla de inicio»).
3. Cierra la tarjeta con × y recarga: no debe volver.
4. En Safari normal, instala siguiendo los pasos. Abierta desde el icono no debe salir la tarjeta, y Ajustes dirá «Ya estás usando la app instalada».
5. Si tenías tests hechos en Safari, mira si la app instalada empieza vacía (es lo que dice el aviso). Prueba a guardar la copia en Safari y restaurarla en la instalada.
6. Chrome en el iPhone: la tarjeta debe pedir abrirla en Safari.

**Android**
1. Chrome en incógnito: salen las tres pantallas; el botón «atrás» vuelve a la anterior y en la primera sale. En incógnito no habrá botón «Instalar».
2. Chrome normal, con la app sin instalar: la tarjeta con «Instalar» puede tardar unos segundos (la señal la decide Chrome).
3. Pulsa «Instalar» y cancela: la tarjeta se cierra. En otra ocasión (o desde Ajustes tras recargar), acepta: debe instalarse.
4. Abierta desde el icono: sin tarjeta.

### Pendiente
- Probar en un iPhone y un Android de verdad.
- Confirmar las decisiones de `docs/decisiones-pendientes.md` (cuándo sale la tarjeta, idioma marcado por defecto, quién ve el primer uso).
- El JavaScript principal pasa de 492,9 a 503,9 kB (153,2 comprimido) y Vite vuelve a avisar de que supera 500 kB. No rompe nada; se resuelve con la división de los bancos de frases que quedó pendiente en la sesión A.
- Fusionar la rama a `master` (lo que dispara el despliegue) queda en manos de César.

## D · 2026-12-09 (rama `lanzamiento/autonomo`, sin push ni cambios en `master`)

### Qué se ha hecho
1. **Puntos 11 y 34 · privacidad y condiciones.** En Ajustes, «Privacy» y «Terms» (en inglés y español), con «atrás» que vuelve a Ajustes. Y «Delete all my data» con confirmación: borra historial y preferencias con `storage.deleteAll()` (nueva, con tests; el formato guardado no cambia), recarga la app y también las otras pestañas abiertas.
2. **Punto 10 · «Report a mistake».** En la corrección de cada ejercicio, un correo ya escrito con módulo, frase, tu respuesta, la esperada, versión e idioma. En las tarjetas de preposiciones está en la lista de fallos del resultado (la tarjeta pasa sola). **Hoy no se ve en ningún sitio** porque el correo sigue siendo el marcador.
3. **Punto 37 · `docs/seguridad-servidor.md`.** Lista que hay que cumplir antes de añadir servidor, cuentas o «Ask Claude». Sin código.

### Commits (rama `lanzamiento/autonomo`)
- `1467ad9` Puntos 11 y 34: Privacy, Terms y borrar todos los datos
- `7ea88a9` Punto 10: «Report a mistake»
- `5b5beea` Punto 37: lista de seguridad
- y el de este informe

### Comprobado
- 37 archivos, 305 pruebas en verde (`npx vitest run --dir src`); `npm run build` correcto.
- Revisión de Codex (`high`) en las tres tareas (`docs/registro-codex.md`): 2 bugs en el código y 5 correcciones en el documento, todo corregido.
- En Edge sin ventana, a tamaño de móvil: Ajustes, textos legales, «atrás», borrar (con una y dos pestañas) y el enlace de error en los seis módulos, usando un correo de ejemplo que no se ha guardado. **No es un móvil real** y no se ha abierto ninguna app de correo.

### Lo que César debe rellenar
Todo en **`src/app/owner.ts`**:

| Marcador | Qué poner |
|---|---|
| `[NOMBRE]` | Tu nombre legal |
| `[EMAIL]` | Un correo de contacto (se verá en la app y recibirá los avisos de errores; mejor uno solo para esto) |
| `[PAÍS]` | Dos veces: en inglés (`en`) y en español (`es`) |

Si se publica sin rellenarlos, `[NOMBRE]`, `[EMAIL]` y `[PAÍS]` se ven tal cual en Privacy y Terms.

### Qué probar (cuando esté publicado y con el correo puesto)
1. Falla una frase y toca «Report a mistake»: debe abrirse tu app de correo con asunto y texto completos. Probarlo en iPhone y Android, con la app instalada.
2. Lee Privacy y Terms en los dos idiomas.
3. «Delete all my data»: **guarda antes una copia** o hazlo en una pestaña privada; borra de verdad.

### Pendiente
- Revisión de los textos legales por ti o un abogado antes de lanzar.
- Confirmar los derechos del contenido (punto 12): las condiciones dicen que es material propio y eso no está comprobado.
- Publicar la privacidad en una dirección web propia para las tiendas (necesita dominio).
- Decisiones nuevas en `docs/decisiones-pendientes.md`.
- El JavaScript principal pasa de 503,9 a 508,3 kB (sigue el aviso de Vite de más de 500 kB; ver sesión A).
- Fusionar la rama a `master` (lo que dispara el despliegue) queda en manos de César.

## E · 2026-12-09 (rama `lanzamiento/autonomo`, sin push ni cambios en `master`)

### Qué se ha hecho
1. **Punto 35 · microanimaciones.** Pulso breve en la respuesta acertada. Al escribir (pasiva, estilo indirecto y collocations), el botón «Check» no se sustituye: el mismo crece, se pone verde o rojo, dice el resultado y a la derecha «Next →». El rótulo «CORRECT / INCORRECT» de encima se quita en esos casos para no repetirlo. Con «reducir movimiento» ya no se mueve nada: antes, la entrada de cada frase y la cuenta de la nota lo ignoraban. Todo pasa por `src/app/motion.ts`, y un test impide animar por fuera.
2. **Punto 22 · vibración.** Un toque al acertar y dos al fallar (`src/app/vibration.ts`). Interruptor «Vibration» en Ajustes, activado por defecto; solo sale donde el navegador puede vibrar. Preferencia nueva `vibration`, que no viaja en la copia. El historial guardado no cambia.
3. **Ley de Fitts.** Todos los botones de respuesta miden al menos 44 px y se ven sin desplazar en 375 × 667. No había nada que corregir; se añade un test para que siga así.

### Commits (rama `lanzamiento/autonomo`)
- `7ffafb1` Punto 35: pulso, «Check» se transforma en el resultado y «reducir movimiento»
- `bf27ddc` Punto 22: vibración e interruptor en Ajustes
- `5c3873e` Ley de Fitts: comprobación y test
- y el de este informe

### Comprobado
- 40 archivos, 322 pruebas en verde (`npx vitest run --dir src`); `npm run build` correcto.
- Revisión de Codex (`high`) en los puntos 35 y 22, sin hallazgos; los tests de la vibración, delegados a Codex (`docs/registro-codex.md`).
- En Edge sin ventana, a tamaño de móvil: el botón es el mismo antes y después de «Check», no queda ninguna animación con «reducir movimiento», las vibraciones (interceptadas, no sentidas) salen cuando toca y no se repiten al retomar un test, y las medidas de todos los botones. **No es un móvil real**: ni la vibración ni el teclado se han probado de verdad.

### Qué probar en el móvil (cuando esté publicado)
**iPhone**
1. Pasiva o estilo indirecto: escribe y pulsa «Check». El botón debe crecer y ponerse verde o rojo; tocarlo pasa de frase y vuelve a abrirse el teclado. Prueba también con Intro y con «Don't know».
2. Acierta una frase: se nota un pulso pequeño.
3. Ajustes del iPhone → Accesibilidad → Movimiento → «Reducir movimiento». En la app nada debe deslizarse ni volar: las tarjetas cambian al momento y la nota sale directa. Quítalo después.
4. En el iPhone no hay vibración ni interruptor: es lo esperado.

**Android**
1. Responde bien y mal en los seis módulos: un toque y dos toques. Si no notas nada, mira que el móvil no tenga la vibración desactivada.
2. Ajustes → «Vibration»: apágala, cierra la app, ábrela y comprueba que sigue apagada.
3. Di si la duración se nota demasiado o demasiado poco (se cambia en un sitio).

### Pendiente
- Probar en móviles de verdad.
- Confirmar las decisiones de `docs/decisiones-pendientes.md` (sesión E): quitar el rótulo grande, ocultar el interruptor en iPhone y dejar las opciones bajo la frase.
- Los botones de las franjas de aviso («Update», «Save a copy») miden 40 px; no son de respuesta y no se han tocado.
- El JavaScript principal pasa de 508,3 a 509,4 kB (sigue el aviso de Vite; ver sesión A).
- Fusionar la rama a `master` (lo que dispara el despliegue) queda en manos de César.

## F · 2026-12-09 (rama `lanzamiento/autonomo`, sin push ni cambios en `master`)

### Qué se ha hecho (punto 15, racha diaria, primera versión)
1. **Cálculo** (`src/history/streak.ts`): racha actual, mejor racha y si hoy ya cuenta, sacado solo del historial. No se guarda nada nuevo, así que al restaurar una copia la racha vuelve con ella. Cuenta desde ya los tests que tenías.
2. **Practise:** una línea bajo «Continue», con tres cartas pequeñas que se encienden cuando hoy está cumplido. **Progress:** racha actual, mejor racha y la regla explicada. En inglés y español. Sin notificaciones.
3. **Celebración:** en el resultado del test que cumple el día sale una carta con los días de racha. Con «reducir movimiento» sale quieta.
4. De la revisión: si hay otra pestaña abierta, ahora se entera de los tests nuevos.

### Commits (rama `lanzamiento/autonomo`)
- `fdba453` Punto 15: lógica de la racha diaria
- `36cd60b` Punto 15: racha en Practise y en Progress
- `6fc16f0` Punto 15: celebración al cumplir el día
- y los de este informe

### Reglas que debes confirmar
Están en `src/history/streakRules.ts`; el detalle, en `docs/decisiones-pendientes.md` (sesión F).
1. Un día cuenta con **1 test terminado**.
2. **Los repasos cuentan** (hoy basta un repaso de una tarjeta).
3. Se perdona **1 día** sin practicar en **cualquier tramo de 7 días** (no por semanas de calendario).
4. Los días perdonados **no suman** a la racha.
5. El día es el de **terminar** el test, en la zona horaria que tenga el móvil en ese momento.

### Comprobado
- 41 archivos, 342 pruebas en verde (`npx vitest run --dir src`); las de la racha, además, en cinco zonas horarias. `npm run build` correcto.
- Revisión de Codex (`high`, adversarial) y tests delegados a Codex (`docs/registro-codex.md`).
- En Edge sin ventana a 375 × 667, claro y oscuro, inglés y español: portada, Progress, celebración solo en el primer test del día, «reducir movimiento», cambio de día con la app abierta y dos pestañas. Sin errores en consola. **No es un móvil real.**

### Qué probar (cuando esté publicado)
1. Abre la app: en Progress, mira si la racha y la mejor racha cuadran con los días que recuerdas haber practicado.
2. En Practise debe decir «Hoy aún no»; termina un test: sale la celebración y, al volver, «Hoy ya está ✓».
3. Haz otro test el mismo día: no debe celebrarlo otra vez.
4. Deja la app abierta de un día para otro y vuelve: debe decir «Hoy aún no».
5. Salta un día: la racha sigue. Salta dos seguidos: desaparece y empieza de 1.
6. iPhone → Accesibilidad → «Reducir movimiento»: la carta de celebración no se mueve.
7. Di si la línea de Practise te estorba: ocupa unos 30 px y baja las tarjetas de módulo.

### Pendiente
- Confirmar las reglas de arriba.
- El «objetivo del día» del plan (p. ej. 10 minutos) y compartir la racha (punto 28) no se han hecho.
- El JavaScript principal pasa de 509,4 a 512,9 kB (sigue el aviso de Vite; ver sesión A).
- Fusionar la rama a `master` (lo que dispara el despliegue) queda en manos de César.
