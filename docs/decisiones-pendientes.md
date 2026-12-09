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
