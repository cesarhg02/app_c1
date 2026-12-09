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
- Desde iOS 16.4 otros navegadores (Chrome, Edge) también permiten añadir a la pantalla de inicio. Se ha seguido el encargo («ábrela en Safari»); se puede cambiar.
- Para cuando se empaquete para las tiendas (Capacitor): dentro de la app nativa habrá que dar por instalada la app en `src/app/install.ts`, o saldría la tarjeta.

### Primer uso (punto 7)
- «Sin historial» significa sin ningún test guardado. Quien ya haya abierto la app (o cambiado el idioma) sin llegar a hacer un test verá las pantallas una vez.
- El inglés sale marcado por defecto, como hasta ahora, aunque el móvil esté en español: la primera pantalla va titulada en los dos idiomas. Si César prefiere que se marque el idioma del móvil, es un cambio pequeño.
- No hay botón para volver a verlas. Tampoco hay «Restaurar copia» dentro de ellas: se restaura desde Ajustes.
