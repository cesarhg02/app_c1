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
