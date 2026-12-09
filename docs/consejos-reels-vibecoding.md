# Consejos de 6 reels sobre apps hechas con IA: qué es verdad y qué aplica a App C1

Revisado el 9-12-2026 sobre el repositorio `cesarhg02/app_c1` (commit `b34ec89`).

## Cómo se ha hecho

- Leí el texto que aparece en pantalla y la descripción de cada reel desde tu Chrome. **No pude oír el audio**, así que lo que solo se dice hablando no está.
- Reel 5 (krishandshiv): solo dice las cosas hablando y en subtítulos palabra a palabra. Lo que pongo de él es una **reconstrucción parcial**.
- Reel 2 (theecommguy): el consejo 10 no aparece en el vídeo. Solo lo manda por privado.
- Cuatro de los seis piden comentar una palabra para mandarte un «prompt». El contenido gratuito es la lista; el valor está en saber qué aplica a tu app, que es lo que hace este documento.
- Leyenda de la tabla. **Verdad**: sí, en parte o no. **Aplica**: sí, ya hecho, no aplica (no hay servidor, cuentas, pagos ni formularios) o futuro (aplicará si añades servidor, cuentas o IA).

## Lo que importa, en una frase

App C1 no tiene servidor, cuentas, pagos, formularios ni claves. Por eso **la mayoría de los ataques de los reels no se pueden hacer hoy contra ella**. Lo que sí aplica:

- proteger tus cuentas (GitHub, Cloudflare, Google Play, Apple);
- mantener las dependencias al día;
- los textos legales;
- lo básico de SEO y compartir para la página de entrada;
- una página 404;
- tres principios de diseño que ya usas a medias.

Todo lo demás pasa a la lista de comprobación del día en que añadas un servidor (cuentas, sincronización o «Ask Claude»).

---

## Reel 1 · pedrommartinezz_ · «10 cosas que pedirle a Claude para que no te hackeen la web»

| # | Consejo | Verdad | Aplica a App C1 | Acción |
|---|---|---|---|---|
| 1 | HTTPS en todas las páginas | Sí | Ya hecho | GitHub Pages y Cloudflare Pages lo dan. Añadir HSTS al mudarse |
| 2 | Ninguna clave escondida en el código | Sí. Todo lo que va al navegador lo puede leer cualquiera | Ya hecho (revisado: no hay claves) | Seguir así; clave para «Ask Claude» solo en servidor |
| 3 | Contraseña larga y doble factor en el panel | Sí | **Sí**: tus cuentas de GitHub, Cloudflare, Google Play, Apple y del dominio son la vía real de ataque | Activar 2FA con app o llave en todas (Google Play y Apple ya lo exigen) |
| 4 | Copia de seguridad automática | Sí | En parte: el código está en GitHub; el progreso del usuario depende de su copia manual | Recordatorio de copia (ya en el plan) |
| 5 | Todo actualizado | Sí | **Sí** | Activar Dependabot; hoy 0 avisos en producción y 4 moderados en herramientas |
| 6 | Formulario protegido contra bots | Sí, si hay formularios que envían datos | No aplica | — |
| 7 | Límite de intentos al iniciar sesión | Sí | No aplica (no hay inicio de sesión) | Futuro |
| 8 | Que cada usuario solo vea sus datos | Sí, es el fallo más común (IDOR) | No aplica (datos solo en el dispositivo) | Futuro |
| 9 | Errores que no enseñen nada interno | Sí | Ya hecho: la build no publica *source maps* y no hay servidor | Mantener los *source maps* fuera de producción |
| 10 | Borrar lo que no uses | Sí: menos código, menos superficie | En parte | Revisar si `workbox-window` y `workbox-build` hacen falta como dependencias directas |

## Reel 2 · theecommguy · «10 Design tips for better UI/UX»

| # | Consejo | Verdad | Aplica a App C1 | Acción |
|---|---|---|---|---|
| 1 | *Pulse to confirm*: una pequeña pulsación al confirmar una acción | Recomendación de estilo, no una regla | Sí | Al acertar, junto con la vibración (punto 22 del plan) |
| 2 | *Expand the same element*: que el botón se transforme en el resultado en vez de aparecer otro elemento | Recomendación de estilo | Sí: la tarjeta que se gira ya lo hace | Aplicarlo al botón Check en las frases |
| 3 | Cambiar iconos con fundido y desenfoque | Gusto | Poco | Opcional |
| 4 | *Rubber band*: efecto elástico al pasar el borde | Gusto; iOS ya lo hace solo | Poco | No tocar el comportamiento del sistema |
| 5 | Mostrar contenido con máscaras | Gusto | Poco | Opcional |
| 6 | *Stage the focus*: oscurecer lo demás para centrar la atención | Sí, principio válido | Ya hecho: los ejercicios ocupan la pantalla entera sin barra | — |
| 7 | Ley de Fitts: objetivos grandes y cerca del pulgar se tocan antes | Sí, principio clásico de interacción | Sí | Mantener botones de respuesta abajo y altos (mínimo 44–48 px) |
| 8 | Ley de Hick: más opciones, más tiempo para decidir | Sí | Sí: 14 botones de preposiciones | Es deliberado (difícil a propósito); no reducir |
| 9 | Umbral de Doherty: responder en menos de unos 400 ms mantiene el ritmo | Sí, principio clásico | Ya se cumple en local | Cuidar la primera carga (dividir el JS, punto 20) |
| 10 | No se ve en el vídeo | — | — | — |

Todas las animaciones nuevas deben respetar `prefers-reduced-motion`, también las que se lanzan desde el código.

## Reel 3 · guillemv.ia · «14 cosas que un hacker va a probar en tu app hecha con vibe coding»

| # | Consejo | Verdad | Aplica a App C1 | Acción |
|---|---|---|---|---|
| 1 | Escribir /admin en la URL | Sí | No aplica (no hay panel) | — |
| 2 | Cambiar el ID en la URL (IDOR) | Sí | No aplica | Futuro: comprobar en el servidor que el dato es tuyo |
| 3 | API key en el navegador | Sí | Ya hecho (no hay) | Futuro: «Ask Claude» solo con servidor propio |
| 4 | Editar el precio | Sí: el precio se decide en el servidor, nunca en el cliente | No aplica (gratis) | Futuro: si cobras, usar la facturación de las tiendas |
| 5 | Pedir −1 unidades | Sí | No aplica | — |
| 6 | Falsear un pago | Sí: verificar el pago en el servidor | No aplica | Futuro |
| 7 | Canjearlo 100 veces (cupón usado en paralelo) | Sí | No aplica | Futuro |
| 8 | Hacerse admin al registrarse (mandar `role: admin`) | Sí | No aplica | Futuro |
| 9 | Adivinar el código (fuerza bruta) | Sí | No aplica | Futuro: límite de intentos |
| 10 | *Prompt injection* a tu IA | Sí, y no tiene solución completa | Futuro, si vuelve «Ask Claude» | Que la IA solo devuelva «correcto / incorrecto + motivo», sin poder hacer nada más |
| 11 | Meter un script en tu nombre de usuario (XSS) | Sí | Ya cubierto: React escapa el texto y no hay `dangerouslySetInnerHTML` | Añadir CSP (punto 9 del plan) |
| 12 | Subir algo que no es una foto | Sí | Casi no: solo importas tu copia JSON, y se valida entera antes de guardar (revisado) | — |
| 13 | `.env` subido a Git | Sí, muy común | Ya hecho: no hay `.env` ni secretos en el repositorio | Activar el *secret scanning* de GitHub |
| 14 | Consultar tu base de datos (inyección SQL o base abierta) | Sí | No aplica | Futuro: con Supabase, reglas RLS siempre activas |

## Reel 4 · pedrommartinezz_ · «20 cosas que pedirle a Claude antes de publicar tu web»

| # | Consejo | Verdad | Aplica a App C1 | Acción |
|---|---|---|---|---|
| 1 | Página de privacidad | Sí; las tiendas la exigen | **Sí** | Punto 11 del plan |
| 2 | Términos y condiciones | En parte: recomendables, no siempre obligatorios | Sí, versión corta | Aviso legal + condiciones de uso con descargo de no afiliación |
| 3 | Secretos fuera del *front* | Sí | Ya hecho | — |
| 4 | Forzar HTTPS | Sí | Ya hecho | HSTS al mudarse |
| 5 | Aviso de cookies | **No siempre.** Solo hace falta si usas cookies o almacenamiento no imprescindibles (analítica, publicidad). Guardar el progreso en el dispositivo es imprescindible y no lo necesita | Hoy no | Si añades analítica, elegir una sin cookies para seguir sin banner |
| 6 | Títulos y descripciones para Google | Sí | Sí, en la página de entrada | `<meta name="description">` en inglés y español |
| 7 | Imagen al compartir (Open Graph) | Sí | Sí | `og:title`, `og:description`, `og:image` |
| 8 | Favicon | Sí | Ya hecho | — |
| 9 | Sitemap y robots.txt | Sí, útil | Poco (una sola página) | `robots.txt` y sitemap simples al tener dominio |
| 10 | Texto alternativo en imágenes | Sí | Casi no hay imágenes | Revisar iconos con significado |
| 11 | Comprimir imágenes | Sí | Ya hecho (solo iconos) | Comprimir las capturas de la ficha |
| 12 | Velocidad de carga | Sí | En parte: un JS de 544 KB | Punto 20 del plan |
| 13 | Contraste de color | Sí | Ya trabajado en el rediseño (paso 1) | Volver a comprobar con Lighthouse |
| 14 | Versión móvil | Sí | Ya hecho (es lo principal) | — |
| 15 | Página 404 propia | Sí | **Sí**: en una TWA, un 404 cuenta como cierre de la app | Página 404 que vuelva a la portada |
| 16 | Enlaces rotos | Sí | Sí, al añadir legal y ayuda | Comprobar antes de cada publicación |
| 17 | Validar formularios | Sí | No aplica (la importación ya se valida) | — |
| 18 | Antispam | Sí, si hay formularios | No aplica | — |
| 19 | Analítica | En parte: útil, pero tiene coste de privacidad | Decisión tuya (punto 19 del plan) | Sin cookies o nada |
| 20 | Un botón claro (una acción principal) | Sí | Sí | «Continue» y la sesión del día como acción principal de la portada |

## Reel 5 · krishandshiv · «POV: you built a website using AI» (reconstrucción parcial)

En los subtítulos y gráficos se ve que pregunta por: **XML sitemap**, si la web se ha enviado (*submitted*) a Google, **título de página y meta descripción** en los resultados de Google y un perfil (*profile*). La descripción vende el servicio de su agencia («nos aseguramos de que no falte nada»).

| Consejo | Verdad | Aplica a App C1 | Acción |
|---|---|---|---|
| Tener sitemap XML | Sí, útil | Poco | Junto con `robots.txt` |
| Dar de alta la web en Google Search Console | Sí | Sí, al tener dominio | Alta y envío del sitemap |
| Título y meta descripción | Sí | Sí | Igual que el reel 4, punto 6 |
| Perfil de empresa en Google | Sí para negocios locales | No aplica | — |

## Reel 6 · murphmaxxing · «20 (pen-test level) ways a stranger hacks your vibecoded app»

Los casos que cita son reales y públicos:

- el ataque HTTP/2 Rapid Reset que Google Cloud frenó (398 millones de peticiones por segundo, 2023);
- el fallo de Okta con nombres de usuario de 52 caracteres (2024);
- el fallo de SAML que corrigió GitLab (biblioteca ruby-saml, 2025);
- el robo de cuentas de Spotify con caracteres Unicode (2013).

Son ataques de nivel avanzado contra servidores. **En App C1 casi ninguno aplica**: no hay servidor propio, inicio de sesión, base de datos ni API.

| # | Ataque | Verdad | Aplica a App C1 |
|---|---|---|---|
| 1 | HTTP/2 Rapid Reset (denegación de servicio) | Sí | No: lo absorbe el hosting |
| 2 | Nombre de 52 caracteres (Okta) | Sí | No aplica |
| 3 | Saltarse SAML | Sí | No aplica |
| 4 | nOAuth: suplantar el correo en un inicio de sesión con Microsoft | Sí | Futuro: identificar por el id del proveedor, nunca por el correo |
| 5 | Alias de GraphQL para saltarse límites | Sí | No aplica |
| 6 | Reutilizar un código 2FA | Sí | No aplica |
| 7 | ReDoS: expresión regular que se cuelga | Sí | Bajo: tus regex corrigen frases cortas en el dispositivo del propio usuario |
| 8 | Confusión del algoritmo de JWT | Sí | Futuro |
| 9 | *Request smuggling* | Sí | No aplica |
| 10 | Envenenar la caché | Sí | Bajo: revisar que el service worker solo cachea tus propios archivos (lo hace) |
| 11 | Falsificar la IP con una cabecera | Sí | Futuro: límite de peticiones de «Ask Claude» |
| 12 | Vistas que se saltan RLS (Postgres/Supabase) | Sí | Futuro |
| 13 | Tokens con `Math.random()` | Sí: no es aleatoriedad segura | Ya bien: solo se usa para barajar ejercicios, nunca para algo secreto |
| 14 | Ataque de tiempo | Sí | No aplica |
| 15 | *Padding oracle* | Sí | No aplica |
| 16 | Contaminación del prototipo | Sí | Bajo: la importación lee solo campos conocidos (revisado) |
| 17 | Inyección de plantillas | Sí | No aplica |
| 18 | Leer archivos con XXE | Sí | No aplica (sin XML) |
| 19 | Secuestro de WebSocket | Sí | No aplica |
| 20 | Unicode en nombres de usuario (Spotify) | Sí | Futuro: normalizar nombres de usuario |

---

## Qué entra en el plan

1. **Nuevo:**
    - 2FA en todas tus cuentas;
    - Dependabot y *secret scanning* en GitHub;
    - página 404;
    - meta descripción, Open Graph, `robots.txt` y sitemap;
    - alta en Google Search Console;
    - condiciones de uso cortas;
    - dos o tres microanimaciones de confirmación, respetando «reducir movimiento».
2. **Ya estaba en el plan:** privacidad, HTTPS/HSTS, CSP, velocidad de carga, analítica sin cookies, vibración.
3. **Lista para el día del servidor:** IDOR, precios y pagos en servidor, límites de intentos y de peticiones, RLS, *prompt injection*, JWT, nOAuth y Unicode. Va en una sesión aparte del plan y solo se hará si añades cuentas o «Ask Claude».
4. **Descartado o matizado:** el banner de cookies no hace falta si no usas analítica con cookies. Las animaciones de los puntos 3 a 5 del reel 2 son cuestión de gusto, no de calidad.
