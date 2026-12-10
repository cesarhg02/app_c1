# Decisiones pendientes de César

Cosas que las sesiones autónomas no podían decidir solas. Se ha elegido la opción más conservadora y se anota aquí para que César la confirme o la cambie.

## 2026-12-09 · Sesión autónoma A

### Dependencias `workbox-build` y `workbox-window` (punto 36)
- **Qué se ha hecho:** nada, se mantienen en `package.json`.
- **Por qué:** ninguno de los dos se importa en el código propio, pero `vite-plugin-pwa@2.0.0` los declara como dependencias *peer* obligatorias (no opcionales) y además trae `workbox-window` para `virtual:pwa-register`, que se usa en el aviso de nueva versión (tarea 3). Quitarlos dejaría las versiones sin fijar y haría depender el build de que npm las instale por su cuenta.
- **Si César prefiere quitarlas:** es seguro solo si acepta que npm las resuelva como peers automáticamente.

### Alertas de seguridad en GitHub (punto 30) — lo hace César en la web
El archivo `.github/dependabot.yml` solo cubre las actualizaciones semanales. Falta activar a mano, en *Settings → Code security* del repositorio:
- Dependabot alerts (alertas de dependencias vulnerables).
- Dependabot security updates (si quiere que abra solo los parches de seguridad).
- Secret scanning y Push protection (avisa si se sube una clave por error).

### Hasta dónde se divide el JavaScript (punto 20)
- **Qué se ha hecho:** cada pantalla de ejercicio (preposiciones, make/get/do, give/make, passive, reported speech, no/none/not) y la ayuda se descargan al abrirlas. El JS principal baja de 554,7 a 492,9 kB (de 168,5 a 149,7 kB comprimido).
- **Qué NO se ha hecho:** los bancos de frases y los generadores (`src/data/bank`, `src/data/collocations`, `src/engine/*`) siguen en el trozo principal, porque `COL` (`src/modules/collocations/config.ts`) los lee al arrancar y las sesiones (`useColSession`, `useNnSession`…) llaman a los generadores de forma síncrona. Sacarlos obliga a separar datos de ejercicio y datos de portada, y a que «empezar test» espere a la descarga. Es un cambio en el motor que CLAUDE.md marca como pieza crítica, así que se deja sin tocar.
- **Si César quiere seguir:** es la siguiente ganancia grande (en torno a 100 kB menos), pero necesita pruebas de equivalencia nuevas.
- **Sin conexión:** todos los trozos están en el precache del service worker; falta que César lo pruebe en el móvil (ver `docs/sesiones-autonomas.md`).

### Aviso de versión nueva con ejercicios dejados a medias (punto 3)
- Actualizar recarga la app y se pierde lo que vive en memoria. Por eso el aviso espera también si hay un test **dejado a medias** con «Finish later», no solo si hay uno en pantalla. Consecuencia: quien deja siempre algo a medias no verá el aviso; aun así la versión nueva se activa sola la próxima vez que cierre la app del todo.
- Transición única: la versión que ya tiene César instalada no sabe mostrar el aviso. La primera actualización a esta versión ocurre como hasta ahora (al cerrar la app del todo y volver a abrirla).

### Recordatorio de copia de seguridad (punto 4)
- Reglas elegidas: 14 días **o** 20 tests desde la última copia, y solo si hay al menos un test nuevo desde entonces (si no hay nada nuevo, no hay nada que proteger). Sin ninguna copia, los días se cuentan desde el primer test.
- El aviso sale solo en Progress; en Ajustes se ve la fecha de la última copia. No hay botón para silenciarlo: desaparece al guardar la copia.
- Un test iniciado antes de guardar la copia y terminado después no cuenta como nuevo (el historial solo guarda la hora de inicio). Efecto: a lo sumo, un recordatorio algo más tarde.

## 2026-12-09 · Sesión autónoma B

### Página 404: el enlace a la portada (punto 31)
- **Qué se ha hecho:** el botón de `public/404.html` apunta a `./`, relativo a donde se sirva la página.
- **Límite:** desde una dirección muy anidada (`/a/b/c`) `./` lleva a `/a/b/`, no a la raíz de la app. Para una dirección de un solo nivel (`/app/no-existe`) funciona. Con dominio propio en la raíz se puede poner `/` y desde cualquier profundidad llevará a la portada; hasta entonces no se conoce la base.
- **Qué no se ha hecho:** adivinar la base con JavaScript.

### Nombre en la cabecera de la portada, en español
- La cabecera de la portada en español decía «Inglés C1» y ahora, igual que en inglés, muestra el nombre de marca de `brand.ts` («C1 English practice»), para que cambiar de nombre sea de verdad una sola línea. Si César prefiere un nombre distinto en cada idioma, hay que añadir un campo a `brand.ts`.

### Colores del manifest
- `theme_color` y `background_color` son los del tema claro (`#f2f0eb`), como pide el plan. El icono es oscuro (`#121418`); en Android el arranque con la app instalada se verá con fondo claro y, ya cargada, la barra sigue al tema del móvil (las metas de `index.html` no han cambiado).

### Descripción larga para buscadores
- Texto nuevo de interfaz en `brand.ts` (`summary`): «Practice for the Cambridge C1 English exam: dependent prepositions, collocations, passive voice, reported speech and more. Works offline.» Está en inglés, sin prometer nada de precio. César puede cambiarlo.

## 2026-12-09 · Sesión autónoma C

### Cuándo sale la tarjeta de instalar (punto 6)
- Sale solo si hay algo concreto que ofrecer: botón «Install» (Chrome, Edge, Samsung Internet), pasos en Safari de iPhone/iPad o «ábrela en Safari» en otros navegadores de iOS.
- En Android u ordenador, si el navegador no manda la señal de instalación, no sale tarjeta (la entrada de Ajustes explica el menú del navegador). Motivo: Chrome tampoco manda la señal cuando la app ya está instalada, y se insistiría a quien ya la tiene. Consecuencia: en Firefox para Android no hay tarjeta.
- Decir que no en la ventana de instalar del navegador cuenta como cerrar la tarjeta (30 días).
- Si ya hay tests guardados en iPhone, la guía avisa de que la app instalada puede empezar vacía y de que conviene guardar antes una copia. Texto nuevo: falta comprobarlo en un iPhone real.
- ~~Desde iOS 16.4 otros navegadores (Chrome, Edge) también permiten añadir a la pantalla de inicio. Se ha seguido el encargo («ábrela en Safari»).~~ **Resuelto (10-12-2026):** César eligió «Instalar desde ese navegador». En iPhone o iPad con Chrome, Edge o Firefox e iOS 16.4 o posterior, la tarjeta y Ajustes explican cómo instalar desde ese mismo navegador: Compartir (en Chrome, en la barra de direcciones o en el menú ⋯) y luego «Añadir a pantalla de inicio». Con iOS anterior, versión desconocida u otros navegadores (Opera, los de dentro de Instagram o Google…) se sigue pidiendo abrirla en Safari. Código en `src/app/install.ts` (`ios-browser`). Falta comprobarlo en un iPhone real.
- Para cuando se empaquete para las tiendas (Capacitor): dentro de la app nativa habrá que dar por instalada la app en `src/app/install.ts`, o saldría la tarjeta.

### Primer uso (punto 7)
- «Sin historial» significa sin ningún test guardado. Quien ya haya abierto la app (o cambiado el idioma) sin llegar a hacer un test verá las pantallas una vez.
- ~~El inglés sale marcado por defecto, como hasta ahora, aunque el móvil esté en español.~~ **Resuelto (10-12-2026), decisión de César:** si no hay idioma elegido, la app sale en el idioma del móvil (español si el primer idioma del navegador empieza por «es»; si no, inglés). Con el móvil en español, la primera vez sale antes que nada una ventana que recomienda el inglés, con «Cambiar a inglés» y «Seguir en español». Escape y el «atrás» del móvil equivalen a seguir en español. Cualquier respuesta guarda el idioma y la preferencia nueva `lang-asked`, así que no vuelve a salir. Esa preferencia es del dispositivo y no viaja en la copia: quien restaura una copia ya trae su idioma. La ventana va antes que el primer uso y que la tarjeta de instalar. Código en `src/app/langPrompt.ts` y `src/app/LangPromptDialog.tsx`.
  - Efecto en quien ya usa la app sin haber tocado nunca el idioma (no tiene `lang` guardado) y tiene el móvil en español: al actualizar pasa a verla en español y le sale la ventana una vez.
- No hay botón para volver a verlas. Tampoco hay «Restaurar copia» dentro de ellas: se restaura desde Ajustes.

## 2026-12-09 · Sesión autónoma D

### Privacy y Terms: los tiene que revisar César o un abogado antes de lanzar (puntos 11 y 34)
Los textos (`src/app/legalTexts.ts`) los ha escrito Claude y no son asesoramiento legal. Antes del lanzamiento:
- ~~Rellenar `[NOMBRE]`, `[EMAIL]` y `[PAÍS]` en `src/app/owner.ts`.~~ **En parte resuelto (10-12-2026):** nombre «César Hiraldo» y país «Spain» / «España» ya están puestos. **Falta el correo**, que César dará más adelante. Mientras tanto, la línea «Contacto:» de Privacy y Terms no sale (antes enseñaba `[EMAIL]`) y tampoco sale «Report a mistake».
- ~~**«Contenido propio» no está confirmado.**~~ **Resuelto (10-12-2026):** César eligió una frase neutra que no afirma la autoría. Las condiciones dicen ahora que la app genera las frases de los ejercicios y que las listas de vocabulario y los puntos de gramática se basan en material de referencia para el estudio del inglés, cuya autoría no se reclama (`src/app/legalTexts.ts`, en/es; `legalDate` pasa a 2026-12-10). **El punto 12 del plan sigue abierto:** falta saber de dónde salen las listas y frases de `referencia/` y si hay permiso del profesor o del libro. «Personal use» ya no dice nada del contenido. **Resuelto (10-12-2026)**, César eligió «Solo la app»: «Please do not copy or redistribute the app.» / «No copies ni redistribuyas la app.»
- No se ha puesto ley aplicable ni juzgados, ni edad mínima, ni la autoridad ante la que reclamar (en España, la AEPD). Es lo que un abogado puede pedir añadir.
- La frase que limita la responsabilidad («en la medida en que la ley lo permita») y la promesa sobre los correos que te escriban («solo para contestarte y para corregir la app») son compromisos tuyos: confírmalos.
- La privacidad nombra a GitHub Pages como alojamiento (`host` en `owner.ts`). Cambiarlo al mudarse (puntos 1 y 2).
- Al tocar los textos, cambiar `legalDate` en `owner.ts`.
- Las tiendas piden además la política de privacidad en una dirección web propia, no solo dentro de la app. No se ha creado esa página: hace falta dominio.

### Borrar todos los datos
- Borra historial, la copia interna `c1.tests.bak` y todas las preferencias de la app, y la recarga: vuelven las pantallas de primer uso, en inglés. Si había otra pestaña abierta, también se recarga.
- No borra los archivos de la app guardados para usarla sin conexión (no son datos de la persona) ni las copias que se hayan guardado como archivo.
- No se ofrece «guardar copia antes» dentro de la ventana de confirmar. Se puede añadir.

### «Report a mistake»: dónde sale y dónde no (punto 10)
- **Tarjetas de preposiciones:** la corrección de cada tarjeta pasa sola en 0,75 o 1,5 segundos, así que no daría tiempo a pulsar nada. El enlace está en la lista de fallos de la pantalla de resultado. Consecuencia: una tarjeta que la app dé por buena y esté mal no se puede avisar desde la app, ni tampoco una de un test descartado. Ponerlo en la propia tarjeta exige parar el avance automático: no se ha tocado.
- **Aciertos que pasan solos** (no / none / not y «¿Qué verbo?»): sin enlace, por el mismo motivo. Sí sale en los fallos y en los aciertos que se quedan en pantalla (escribiendo, pasiva y estilo indirecto).
- La pantalla de resultado de los demás módulos no repite el enlace.
- El correo lleva como versión la de `package.json` (hoy 0.1.0, no se sube sola) y el día de la compilación.
- El correo se escribe en el idioma de la interfaz; con la app en inglés te llegará en inglés.
- Si no hay app de correo en el móvil, tocar el enlace no hace nada.

## 2026-12-09 · Sesión autónoma E

### «Check» se transforma en el resultado (punto 35)
- Solo hay botón «Check» al escribir (pasiva, estilo indirecto y collocations escribiendo). Ahí el mismo botón se pone verde o rojo, dice «✓ Correct» o «✕ Incorrect» y a la derecha «Next →»; tocarlo pasa de frase, como antes.
- El rótulo grande «CORRECT / INCORRECT» que salía encima de la corrección se ha quitado en esos tres casos, para no decir lo mismo dos veces. La corrección (tu respuesta, la buena, las reglas) sigue igual. Si César lo echa de menos, es volver a poner una línea en cada módulo. **Resuelto (10-12-2026):** César eligió «Dejarlo como está». No vuelve el rótulo grande: el botón muestra ✓ / ✕ con texto y color.
- En los ejercicios de elegir (¿qué verbo?, no / none / not) y en las tarjetas no hay «Check»: se quedan como estaban, con el pulso en la respuesta acertada.

### Vibración (punto 22)
- El interruptor solo aparece donde el navegador puede vibrar. **En el iPhone no sale** (Safari no deja vibrar a las webs). En un ordenador con Chrome o Edge puede salir aunque no haya nada que vibre. Si César prefiere verlo siempre, desactivado y con una explicación, es un cambio pequeño. **Resuelto (10-12-2026):** César eligió «Ocultarlo en iPhone». Se queda como está y no cambia el código.
- Vibra una vez por respuesta corregida. En las tarjetas de dos huecos, al completar la tarjeta (o al fallar), no en el primer hueco acertado.
- El ajuste no viaja en la copia de seguridad.
- Al empaquetar para las tiendas, la vibración del iPhone se puede añadir en `src/app/vibration.ts` con el componente nativo (`@capacitor/haptics`, dependencia nueva).

### Botones de respuesta y pulgar (ley de Fitts)
- Medido en un navegador a 375 × 667 (inglés y español), a 375 × 548 (Safari con sus barras) y simulando el teclado abierto: ningún botón de respuesta baja de 44 px (el menor, las 14 preposiciones, 82 × 44) ni queda fuera de la pantalla. No se ha cambiado nada de la disposición.
- En los ejercicios de elegir (¿qué verbo?, no / none / not) las opciones van justo bajo la frase, así que quedan entre un tercio y la mitad de la pantalla, contando desde arriba. Se alcanzan, pero no es la zona más cómoda del pulgar. Se dejan ahí porque fue decisión de César tras probarlo en el iPhone. Si al usarlo cuesta llegar, la alternativa es anclarlas abajo (queda un hueco entre la frase y los botones).
- Fuera de los ejercicios, los botones «Update» y «Save a copy» de las franjas de aviso miden 40 px. No son de respuesta y no se han tocado.

## 2026-12-09 · Sesión autónoma F

### Reglas provisionales de la racha (punto 15): confirmar o cambiar
Los números están en **`src/history/streakRules.ts`**; la lógica y los textos de la app los leen de ahí.

> **Resuelto (10-12-2026), qué cuenta para cumplir el día:** César eligió «1 test con al menos 10 respuestas». Cuenta 1 test terminado, normal o repaso, con 10 preguntas respondidas o más (`testsPerDay: 1`, `minAnswers: 10`, `countReviews: true`). Las de «Don't know» cuentan. Se mide con el campo `done` del historial: en preposiciones, una tarjeta de dos huecos es una pregunta. Varios tests cortos el mismo día no se suman. Así se cierra el atajo del repaso de una sola tarjeta. En la app la regla dice «10+ questions» / «10 preguntas o más». 
>
> **Resuelto (10-12-2026), días perdonados:** César eligió «2 días en cualquier tramo de 7» (`freeDays: 2`, `everyDays: 7`). Se puede faltar, por ejemplo, el fin de semana entero. Lo que rompe la racha es un tercer día sin practicar dentro de cualquier tramo móvil de 7 días, también si son 3 seguidos. En la app: «You can miss 2 days in every 7» / «Puedes faltar 2 días de cada 7». Con esto quedan confirmadas las cuatro reglas de la tabla.

| Regla de hoy | Dónde se cambia | Qué podrías preferir |
|---|---|---|
| ~~Un día cuenta con **1 test terminado**~~ (resuelto arriba) | `testsPerDay: 1` | 2 tests. El plan hablaba también de «10 minutos»: eso no es un número que cambiar, habría que programarlo |
| ~~**Los repasos cuentan**~~ (resuelto arriba, con el mínimo de 10) | `countReviews: true` | Que no cuenten. Ojo: hoy basta un repaso de 1 sola tarjeta, o un test entero respondido con «Don't know», para cumplir el día |
| ~~Se perdona **1 día** sin practicar…~~ (resuelto arriba: ahora son 2) | `freeDays: 2` | — |
| ~~…**en cualquier tramo de 7 días**~~ (confirmado) | `everyDays: 7` | Contar por semanas de lunes a domingo: es otra regla (permitiría faltar domingo y lunes seguidos) y habría que programarla |

### Cómo se han interpretado (lo que no decía el encargo)
- **«1 día cada 7»** es un tramo móvil: entre dos días perdonados tiene que haber al menos 7 días de calendario (del lunes al lunes siguiente vale; del lunes al domingo, no). Es la lectura más estricta.
- **Los días perdonados no suman.** Si practicas lunes, miércoles y jueves, la racha es 3, no 4.
- **Hoy no cuenta como perdido** hasta que acaba: la racha de ayer se sigue viendo, con «Not done yet today».
- **Al romperse, la racha vuelve a empezar desde 1**, aunque los últimos días antes del fallo, contados sueltos, hubieran cumplido la regla.
- **El día de un test es el día en que se termina**, no en el que se empieza (un test dejado con «Finish later» cuenta el día que lo acabas). Los tests sin terminar no cuentan.
- **Zona horaria:** se usa la que tiene el móvil ahora, también para los tests antiguos. Al viajar, un test hecho cerca de medianoche puede pasar al día de al lado y alargar o cortar una racha pasada. Evitarlo obligaría a guardar el día en cada test (cambiar el formato del historial), y no se ha hecho.
- **Historial anterior:** la racha y la mejor racha se calculan con todos los tests ya guardados, también los de antes de esta versión.
- **Cambiar el reloj del móvil** permite fabricar rachas. Sin servidor no se puede impedir; no se ha intentado.

### Qué se ve y qué no
- En Practise, la línea solo sale si ya hay algún test guardado. Con la racha rota dice «Finish a test to start a streak», sin reproches ni contador a cero.
- No se avisa de que la racha está a punto de romperse ni de que se ha gastado el día libre. Es a propósito (el plan pedía no meter ansiedad); se puede añadir.
- La celebración sale en la pantalla de resultado del test que cumple el día. Si el primer test del día se guarda sin terminar, no hay celebración hasta que se termine uno.
- Textos nuevos en `src/app/streakText.ts` (inglés y español).

## 2026-12-10 · Portada: «Continue», llama y subrachas

- **Llama gris:** se apaga mientras hoy no cuente, aunque la racha siga viva (el número se mantiene). Con la racha rota sale gris con un 0.
- **Subrachas:** mismas reglas que la general (un test o repaso de 10 preguntas o más; 2 días perdonados de cada 7), cada una con los tests de su parte.
- **«Continue» al cerrar la app (resuelto):** César eligió conservar el ejercicio. Se guarda en `c1.unfinished.<módulo>` mientras haya algo respondido o escrito. No va en la copia de seguridad y «Delete all my data» lo borra. Se ha añadido una línea en Privacy.
- **Tiempo de un test retomado:** como ya pasaba con «Finish later», la duración cuenta las pausas; ahora una pausa puede ser de días. No se cambia porque la racha usa inicio + duración para saber qué día se terminó.
- **Nombre:** «English Practice» se ha puesto en `brand.ts`, así que sale también en la pestaña, al instalar, en la imagen al compartir y en Privacy / Terms. Debajo del icono del móvil sigue «C1 practice».

## Para más adelante (pedido por César, 2026-12-10)

### Apuntes de teoría dentro de cada ejercicio
- Unos apuntes breves de teoría en cada uno de los seis ejercicios. **No implementar todavía.**
- Antes hay que decidir de dónde sale el texto: CLAUDE.md prohíbe inventar reglas o explicaciones. O César (o su profesor) aporta los apuntes, o Claude resume lo que ya hay en `referencia/` y César lo aprueba. Las explicaciones se traducen a los dos idiomas; los ejemplos se quedan en inglés.

### Notificaciones en el móvil (estudiado, sin decidir)
- Con la web actual y sin servidor no se puede programar un recordatorio fiable con la app cerrada.
- Opciones: (a) hacerlo al empaquetar para las tiendas, con notificaciones locales (`@capacitor/local-notifications`, dependencia nueva, sin servidor) — recomendada; (b) Web Push ya, con un servidor pequeño que envíe los avisos: rompe «sin servidor ni servicios externos», obliga a cambiar Privacy y, en iPhone, solo funciona con la app instalada (iOS 16.4+).
