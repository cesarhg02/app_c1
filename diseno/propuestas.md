# Rediseño de C1 English practice — diagnóstico y propuestas

8 de diciembre de 2026. Solo diagnóstico y propuestas: no se ha cambiado código de la app, ni
`master`, ni la web publicada.

**De dónde sale:** tus 4 capturas (todas en modo oscuro), la web publicada recorrida en un
móvil simulado (390 × 844, claro y oscuro, y una pantalla pequeña de 375 × 667) y el código de
las pantallas. «Teclado abierto» se ha simulado recortando la altura: **conviene comprobarlo en
tu móvil**.

> El punto 4 de tu mensaje llegó cortado («seguir como PWA o … con el teclado abierto»). He
> supuesto que pedías decidir entre web instalable y app de tienda, y que las maquetas de
> escribir se vean con el teclado abierto.

---

## 0. Resumen: dónde hay que trabajar más

La app funciona bien como ejercicio. Como producto le faltan tres cosas, por este orden:

1. **La pantalla de ejercicio en el móvil.** Es donde se pasa casi todo el tiempo y hoy, en los
   módulos de frases, comparte sitio con el título, las migas y el botón History.
2. **Una razón para volver.** Al abrir la app no hay «sigue donde lo dejaste», ni «repasa lo
   que fallaste», ni una idea de cómo vas.
3. **No perder el progreso.** Hoy vive solo en el navegador y no se puede copiar.

El aspecto visual es lo cuarto. Se ve limpio, pero genérico y poco coherente.

---

## 1. Diagnóstico

Gravedad: **A** = arreglar antes de lanzar · **B** = importante · **C** = detalle.

### 1.1 Los problemas más importantes, de toda la app

| # | Gravedad | Problema | Por qué importa |
|---|---|---|---|
| 1 | A | En Reported speech, Passive, No/none/not y collocations el ejercicio no ocupa la pantalla: cabecera, migas y barra se llevan unos 200 px. Con el teclado abierto, «Check» y «Don't know» quedan cortados y la corrección cae fuera de la vista. | Hay que desplazarse en cada frase. |
| 2 | A | El gesto o botón «atrás» del móvil no vuelve a la pantalla anterior: la app no registra por dónde has pasado, así que atrás sale de ella. | En Android es la forma normal de volver. Se pierde un test a medias. |
| 3 | A | El progreso se guarda solo en el navegador, sin copia (y si el navegador no deja escribir, dura lo que la app abierta). En iPhone, además, lo practicado en Safari **no pasa** a la app instalada en la pantalla de inicio, y Safari puede borrar los datos de una web en la que no entras tras siete días de uso del navegador (comprobar ambas cosas en un iPhone real). | Un usuario que pierde su historial no vuelve. |
| 4 | A | No hay forma de repasar lo fallado otro día. El historial enseña los fallos, pero «Review missed» solo está justo al acabar el test, y los «más fallados» son etiquetas que no se pueden tocar. | Es lo que más ayuda a aprender y ya hay datos guardados para hacerlo. |
| 5 | A | La portada no tiene acceso rápido: para repetir lo de ayer hay que buscar el módulo (a veces bajando), revisar opciones y pulsar Start. Un test a medias se conserva solo mientras la app siga abierta, y nada lo indica. | Fricción diaria. |
| 6 | A | El historial está roto a lo ancho: las 7 pestañas se amontonan en un óvalo gigante (se ve en tu captura). Además abre por defecto en el modo de preposiciones, así que puede salir vacío aunque hayas practicado otra cosa. | Parece un fallo y esconde el progreso. |
| 7 | B | Accesibilidad: «Don't know» en Write Mode solo responde al toque (no al teclado ni, probablemente, al lector de pantalla); la casilla que se ve no es un campo de verdad, sino un dibujo sobre uno oculto; «Correct / Incorrect» no se anuncia; la ventana «Leave the test?» no se comporta como ventana (no recibe el foco ni se cierra con Escape). | Excluye usuarios y las tiendas lo miran cada vez más. |
| 8 | B | Contraste bajo en varios colores (tabla en 1.4). | Cuesta leer, sobre todo al sol. |
| 9 | B | El color no significa nada fijo: naranja es «Vocabulary», «Verbs» y «make»; rosa es «Grammar» en la portada y el color de collocations; cada módulo tiene además otro color propio. | No ayuda a orientarse. |
| 10 | B | Textos largos y pensados para ordenador: «keys 1, 2, 3 work too», «press Enter», «107 verb phrases, 91 subjects and 81 speakers». | Ruido en un móvil. |
| 11 | B | Cuando publiques una versión nueva, el usuario no recibe aviso: entra al cerrar la app del todo. | Con usuarios reales, los arreglos tardan en llegar. |
| 12 | C | La barra del móvil y la pantalla de arranque son siempre oscuras, aunque uses modo claro. No se puede elegir tema. | Se nota al instalar. |

### 1.2 Pantalla por pantalla

**Portada**
- A · Sin «continuar», sin repaso y sin resumen de progreso.
- B · Seis tarjetas casi iguales con descripciones largas; no caben en una pantalla (1.272 px de
  alto en un móvil de 844).
- B · Los números 1, 2, 3 sugieren un orden de estudio que no existe.
- B · «0% last of 1 test» puede salir de haber abandonado tras una sola frase. Desanima y no
  dice cuánto sabes.
- C · «History» está arriba a la derecha, la zona más difícil para el pulgar.

**Inicio de cada módulo**
- A · (Preposiciones) por defecto empieza con **las 125 tarjetas**. Una sesión normal debería ser 20.
- B · Los tipos de frase elegidos (Reported speech, Passive) se ven como tres botones morados
  enormes sin marca de selección: parecen botones para empezar.
- B · «How it works» ocupa una fila entera; debajo de Start hay un párrafo largo.
- B · La consulta es distinta en cada módulo: preposiciones tiene lista aparte; collocations
  pega 77 (o 66) entradas debajo, casi 5.000 px de página; No/none/not muestra las reglas;
  Passive y Reported speech solo tienen la ayuda emergente.
- C · Se recuerda el modo, pero no cuántas frases ni qué categorías.

**Ejercicio de tarjetas (preposiciones, Select Mode)**
- Es lo mejor de la app: pantalla completa, botones abajo, animación clara. Hay que conservarlo.
- B · 14 botones de 42 px en 5 columnas; «between» no cabe en el suyo.
- B · La tarjeta pasa sola (0,75 s si aciertas, 1,5 s si fallas). Con fallo es poco para leer, y
  no se puede pausar.
- C · Los montones «Wrong / Right» repiten lo que ya dice la barra de arriba.
- C · Las partes «sb / sth» en blanco translúcido sobre naranja casi no se leen.

**Ejercicio de tarjetas (Write Mode)**
- Con el teclado abierto cabe todo. Bien resuelto.
- B · La casilla queda estrecha, apretada entre los dos montones.
- B · «Don't know» parece desactivado (gris sin fondo).

**Ejercicios de frases (los otros cinco módulos)**
- A · Ver problema 1.
- A · «Check» y «Next» cambian de sitio según la longitud de la frase y de la corrección. Deben
  estar fijos abajo.
- B · (Por comprobar en tu móvil) En iPhone es probable que tras «Next» el teclado no se vuelva
  a abrir solo y haya que tocar la casilla en cada frase.
- B · La corrección apila veredicto, tu respuesta, solución y etiquetas. No marca **dónde**
  estaba el error dentro de tu frase (hacerlo bien exige tocar la lógica de corrección; las
  maquetas lo muestran como mejora posterior).
- B · El botón de salir se llama «Quit» y pide confirmación en tarjetas, y «Stop» sin
  confirmación en frases.
- C · Las comillas de la frase y la numeración «1» arriba a la derecha no aportan.

**Resultado**
- B · Un porcentaje enorme sin contexto: ni comparación con la vez anterior ni qué regla reforzar.
- B · «Back to start» vuelve al inicio del módulo, no a la portada.
- C · La lista de falladas es densa y la letra de la corrección, pequeña.

**Historial**
- A · Pestañas rotas y pestaña por defecto equivocada (problema 6).
- B · Con un solo test la gráfica es un punto suelto; en móvil no lleva fechas y el detalle de
  cada punto solo aparece al pasar el ratón.
- B · Los puntitos de color de cada fila no tienen leyenda. «Sample» o «Generated sentences»
  no le dicen nada al usuario.
- C · «History saved in this browser only» está al final, en letra pequeña: es un aviso
  importante sin ninguna solución al lado.

**Lista de palabras**
- B · 6.400 px seguidos; el buscador se queda arriba y desaparece al bajar.

**Ayuda y ventana de salir**
- C · La ayuda funciona bien (se cierra con ×, Escape o tocando fuera). El botón × mide 40 px.

**No existen:** primer uso, ajustes, copia de seguridad, «acerca de», privacidad, contacto, y
pantalla de error si algo falla.

### 1.3 Uso con una mano

- Botones por debajo de los 44 px recomendados: History (42), Home en las migas (36), «How it
  works» (40), selector de cantidad (42), Quit/Stop (40), opciones de preposición (42), pestañas
  del historial (40). Se quedan cerca, pero conviene 48.
- Lo que se usa todo el rato (empezar, comprobar, siguiente) debe ir abajo y fijo.

### 1.4 Contraste, y modo claro y oscuro

La referencia habitual (WCAG AA) pide 4,5 : 1 para texto normal y 3 : 1 para texto grande.

| Dónde | Contraste | |
|---|---|---|
| Blanco sobre turquesa (Passive, oscuro) | 2,4 | no llega |
| «sb / sth» translúcido sobre naranja | 2,0 | no llega |
| Blanco sobre rosa (números, oscuro) | 2,9 | no llega |
| Blanco sobre naranja (tarjeta de verbos) | 3,2 | solo texto grande |
| Blanco sobre lila (Reported speech, oscuro) | 3,3 | solo texto grande |
| «CORRECT» verde sobre fondo verde (claro) | 3,2 | solo texto grande |
| «INCORRECT» rojo sobre fondo rojo (oscuro) | 3,2 | solo texto grande |
| Borde de casillas y tarjetas (claro / oscuro) | 1,4 / 1,25 | casi invisible |
| Texto gris secundario (claro / oscuro) | 4,6 / 6,0 | correcto |

- Los dos modos existen y siguen al sistema. En oscuro, tarjetas, botones y fondo se distinguen
  muy poco.
- Con «reducir movimiento» activado se apagan las animaciones de estilo, pero **no** las de
  reparto y vuelo de las tarjetas (se hacen desde el código).
- La letra está fijada en píxeles: no crece si el usuario agranda la letra en su navegador.

---

## 2. Navegación propuesta

### 2.1 La idea

Una **barra inferior con tres pestañas**. Cada una contesta una pregunta:

| Pestaña | Pregunta | Contenido |
|---|---|---|
| **Practise** | ¿Qué hago hoy? | Continuar, y los 6 módulos con su progreso |
| **Review** | ¿Qué se me resiste? | Lo fallado, agrupado por módulo, y «repasar todo» |
| **Progress** | ¿Cómo voy? | Actividad, evolución, puntos débiles e historial |

**Ajustes** va en un icono arriba a la derecha de las tres pestañas, siempre en el mismo sitio: se usa poco y no merece pestaña.

Para que Review y Progress no se pisen: **Review sirve para practicar** lo pendiente y **Progress para mirar** resultados. Los fallos de un test antiguo se siguen viendo en su detalle, desde Progress.

Por qué barra inferior: llega el pulgar, se ve siempre dónde estás y sustituye a las migas y al
botón History. No hacen falta más pestañas: con seis módulos, una «Topics» separada obligaría a
un toque extra para lo más común.

Durante un ejercicio **no hay barra ni cabecera**: solo cerrar (✕), avance y contador arriba; y
el botón principal fijo abajo, encima del teclado.

### 2.2 Mapa

```
Primer uso (una vez) ─► Practise
                         ├─ Continue ─────────────► Ejercicio ─► Resultado ─┬─► Repasar falladas
                         ├─ Módulo ─► Start ──────► Ejercicio               ├─► Otra ronda
                         │    ├─ Reglas o lista de palabras                 └─► Inicio
                         │    └─ Ayuda (?)
                         └─ ⚙ Ajustes ─► Copia de seguridad · Tema · Instalar · Privacidad · Acerca de
                       Review ─► Repasar todo / por módulo ─► Ejercicio
                       Progress ─► Módulo ─► Test concreto (sus fallos)
```

El «atrás» del móvil recorre este mapa hacia arriba. Dentro de un ejercicio, pregunta antes de salir.

### 2.3 Qué hay en la portada, de arriba abajo

1. Nombre de la app y ⚙.
2. **Tarjeta «Continue»**: el último módulo, modo y cantidad, con un botón. Si hay un test a
   medias: «Resume · 7 of 20».
3. Aviso de repaso: «14 to review», que lleva a Review. Si no hay, no aparece.
4. Los 6 módulos en filas compactas (Grammar y Vocabulary), cada uno con una barra de progreso.
5. Barra inferior.

Primer uso, sin historial: en lugar de «Continue», una tarjeta «Start here» con una ronda corta.

### 2.4 Cada elemento que pediste

| Elemento | Propuesta | ¿Para lanzar? |
|---|---|---|
| Barra inferior | Practise · Review · Progress | **Imprescindible** |
| Seguir practicando | Tarjeta «Continue»; la app recuerda módulo, modo, cantidad y categorías | **Imprescindible** |
| Retomar test a medias | Con la app abierta ya se conserva: basta mostrarlo. Que sobreviva al cerrar la app pide guardar datos nuevos | Mostrarlo: imprescindible. Sobrevivir al cierre: puede esperar |
| Progreso por módulo | Media de los últimos 3 tests terminados + «practised today / 5 days ago» | Recomendable (la fórmula la decides tú) |
| Repaso de falladas | Preposiciones, collocations y No/none/not: se puede con lo ya guardado. Se repasa por tarjeta (preposiciones), collocation o regla, no por frase exacta. Sale de la lista tras 2 tests seguidos en los que aparece y no se falla | **Imprescindible** en esos 4 |
| Repaso en Passive y Reported speech | Hoy no se guarda bastante para volver a corregir la misma frase. Hay que ampliar lo guardado o generar frases nuevas de la regla fallada | Puede esperar (ver decisiones) |
| Historial | Dentro de Progress, un módulo cada vez, con un desplegable en vez de 7 pestañas | **Imprescindible** |
| Ajustes | Tema (sistema, claro, oscuro), copia, borrar datos, instalar, privacidad, acerca de, contacto | **Imprescindible** (mínimo) |
| Ayuda | Icono «?» en cada módulo, mismo texto que hoy, más corto para móvil | **Imprescindible** |
| Primer uso | Una o dos pantallas: qué es, cómo instalarla (en iPhone, **antes** de practicar) y dónde se guarda el progreso | **Imprescindible** |
| Copia de seguridad | «Save a copy» crea un archivo con los tests y las preferencias (no el test a medias); «Restore» comprueba que el archivo sea válido y de una versión conocida, lo suma a lo que haya sin duplicar y, si está dañado, no toca nada. Sin servidor ni cuentas. Recordatorio cada cierto número de tests | **Imprescindible** |
| Consulta (reglas y listas) | Una pantalla «Reference» en cada módulo, con el buscador fijo | Puede esperar (hoy ya existe en 4) |
| Aviso de versión nueva | Franja «New version · Update» | Recomendable |
| Racha, meta diaria, logros | Se pueden calcular del historial | Puede esperar |
| Recordatorios | En una web piden un servidor | Puede esperar |
| Cuentas y sincronización entre móviles | Servidor, privacidad y coste | Puede esperar |
| Sesión mezclada o simulacro | Mezclar módulos | Puede esperar |

«Continue» repite lo último que hiciste con un toque; solo promete retomar un test a medias mientras la app siga abierta.

**Si hay que recortar,** lo que de verdad bloquea el lanzamiento es: la pantalla de ejercicio, la barra inferior y el «atrás», los problemas de accesibilidad, la copia de seguridad, y privacidad y contacto.

Ninguno de estos cambios requiere dependencias nuevas.

---

## 3. Tres direcciones visuales

Maquetas: [`maquetas/index.html`](maquetas/index.html) (se abre en cualquier navegador). Las tres
usan la misma navegación y las mismas frases de la app, para que compares solo el estilo. Las
cifras de progreso son de ejemplo.

### A · «Card table» (mesa de cartas)

- **Idea:** la baraja que ya tienes, convertida en identidad de toda la app. Cada módulo es una
  baraja con su color; el ejercicio es una carta grande.
- **Tipografías:** Familjen Grotesk (títulos) e Instrument Sans (texto). Ya están en la app.
- **Colores:** fondo piedra `#F2F0EB` / carbón `#111318`; seis colores de módulo oscurecidos para
  que el texto blanco se lea; verde y rojo solo para resultados.
- **Componentes:** cartas con bordes redondeados y una segunda carta asomando, botón principal
  ancho abajo, fichas con marca ✓ al elegir, barras de progreso del color del módulo.
- **Público:** estudiantes de 17 a 35 que preparan el examen y practican en ratos cortos.
- **Riesgo:** seis colores piden disciplina para no parecer un juguete.

### B · «Marked paper» (examen corregido)

- **Idea:** un cuaderno de examen. La corrección es la de un profesor: tachado y palabra buena
  encima, nota al margen.
- **Tipografías:** Newsreader (frases y títulos) y Source Sans 3 (botones y datos).
- **Colores:** papel `#FBF8F1` y tinta `#1D2433`; azul de bolígrafo para lo tuyo, rojo para
  corregir, verde para aciertos. Oscuro: azul noche `#131720`.
- **Componentes:** líneas finas en vez de cajas, listas numeradas por apartados, casilla de
  escribir como renglón, tabla de notas en el progreso.
- **Público:** adultos y profesionales, academias; quien quiere sensación de examen serio.
- **Riesgo:** puede parecer árido, y las tarjetas pierden protagonismo.

### C · «Daily run» (entrenamiento diario)

- **Idea:** un entrenador. Una ronda al día, anillo de objetivo, racha y botones gordos que se
  hunden al pulsar.
- **Tipografías:** Nunito (todo, muy redonda).
- **Colores:** violeta `#5B3DF5` como único color de acción, lima para progreso, fondo `#F6F5FF` /
  `#14121F`.
- **Componentes:** anillos, chapas de racha, camino de módulos, hoja de corrección que sube desde
  abajo.
- **Público:** más joven, que necesita enganche para ser constante.
- **Riesgo:** la racha y la meta son funciones nuevas; puede chocar con quien busca seriedad.

### Recomendación: **A**, con la corrección de B

- Parte de lo mejor que ya tienes (la tarjeta que se voltea) y le da personalidad propia.
- Es la que menos trabajo cuesta: mismas fuentes, mismos colores base y misma animación.
- Sirve igual para un chico de 18 que para un adulto.
- De B tomaría la forma de corregir las frases escritas (tu respuesta, y debajo la buena con los
  cambios marcados), que es donde más se aprende.
- De C dejaría la racha para más adelante, si ves que la gente no vuelve.

**Plan si la apruebas** (cada paso, publicable por sí solo):
1. Colores, letra y botones comunes, con los contrastes arreglados.
2. Pantalla de ejercicio única para los seis módulos (problema 1).
3. Barra inferior, portada nueva y «atrás» del móvil.
4. Progress y Review.
5. Copia de seguridad, ajustes y primer uso.
6. Icono, nombre y detalles de instalación.

---

## 4. Camino al lanzamiento

### 4.1 ¿Web instalable o app de tienda?

| | Seguir como web instalable (hoy) | Publicar en Google Play | Publicar en App Store |
|---|---|---|---|
| Coste | 0 € (más dominio) | Cuota única (unos 25 USD) | 99 USD al año |
| Trabajo extra | Ninguno | Empaquetar la web; poco | Envolverla y añadir funciones propias de móvil |
| Obstáculos | Instalar en iPhone no es evidente | Cuenta personal nueva: prueba cerrada con 12 personas durante 14 días seguidos antes de publicar | Apple suele rechazar las webs simplemente envueltas (norma 4.2) |
| Cobrar | Web propia: hace falta servidor y pasarela | Compras de la tienda, con comisión | Igual |

**Recomendación:** lanzar primero como web instalable, con una guía de instalación dentro. Con
usuarios que vuelven, pasar a Google Play. App Store al final, cuando haya repaso, recordatorios
y algo que justifique ser app. La herramienta habitual para empaquetar es **Capacitor**
(dependencia nueva: te la pediría entonces).

### 4.2 Decisiones y pendientes antes de lanzar

1. **Público y modelo de negocio.** Gratis, pago único, suscripción o venta a academias. De esto
   depende si hacen falta cuentas y servidor.
2. **Nombre y marca.** «C1 English practice» es descriptivo y difícil de proteger o encontrar.
   No uses «Cambridge» en el nombre ni en el icono, y añade que la app no está afiliada ni
   respaldada por Cambridge. No he encontrado una norma oficial de Cambridge para apps de
   terceros: consúltalo antes de vender.
3. **Derechos del contenido.** Confirmar de quién son las listas y frases, y si alguna viene de
   un libro o de un profesor.
4. **Calidad del contenido.** Cerrar las dudas pendientes del profesor (no se han tocado) y poner
   un «report a mistake» en la corrección.
5. **Cantidad de contenido.** Seis módulos no cubren el C1. Sin «Use of English» más completo,
   evita prometer «preparación del examen».
6. **Dónde alojarla.** GitHub Pages no está pensado para alojar un negocio o un servicio de pago:
   habrá que moverla y ponerle dominio. Cambiar de dirección **separa el progreso guardado**, así
   que la copia de seguridad va antes de la mudanza.
7. **Privacidad y avisos legales.** Política de privacidad (las tiendas la exigen aunque no
   recojas nada), aviso legal y contacto.
8. **Saber qué pasa.** Sin analítica no sabrás si se usa. Decidir entre seguir sin ella, un
   formulario de opinión, o una analítica sin datos personales (servicio externo: hoy excluido).
9. **Idioma de la interfaz.** Hoy todo en inglés.
10. **Probar en móviles de verdad**, sobre todo iPhone con teclado, y con 5–10 personas que no
    seas tú.
11. **Licencia del código.** Mira si el repositorio es público; si lo es, cualquiera puede copiar
    la app y su contenido.

### 4.3 Dependencias que podrían convenir (ninguna añadida)

- `@testing-library/react` y `jsdom`: pruebas de las pantallas nuevas y del «atrás». Hoy solo se
  prueba la lógica. Recomendable al empezar a construir.
- Capacitor: solo si se va a tiendas.
- Para la barra inferior, la navegación y la copia de seguridad: ninguna.

### 4.4 Fuentes consultadas

Datos de tiendas y navegadores consultados el 8-12-2026; en varios casos son fuentes de
terceros, así que **verifícalos en la web oficial antes de pagar o publicar**.

- Prueba cerrada de Google Play: <https://ontest.app/blog/google-play-12-testers-14-days-requirement-explained>
- Norma 4.2 de Apple: <https://www.mobiloud.com/blog/app-store-review-guidelines-webview-wrapper/>
- Borrado de datos en Safari: <https://bugs.webkit.org/show_bug.cgi?id=237350> y
  <https://webkit.org/?p=14403>
- Límites de GitHub Pages: <https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits>

---

## 5. Segunda opinión de Codex (razonamiento alto, 1 iteración)

**Aceptado:** precisar la regla de repaso (por tarjeta, collocation o regla, contando tests, no
frases sueltas); separar Review (practicar) de Progress (mirar); ajustes visibles en las tres
pestañas; detallar qué hace la copia; bajar a «recomendable» el progreso por módulo y el aviso de
versión; matizar que el historial sí enseña los fallos, que Passive y Reported speech tienen
ayuda, que guardar puede fallar y que el test a medias no sobrevive al cierre.

**Descartado:**
- «Tus capturas no son todas oscuras»: confundió las hojas de capturas que le adjunté con las tuyas.
- «Reducir movimiento sí apaga las animaciones»: las de las tarjetas se lanzan desde el código
  (`TestView.tsx`) y la regla de estilo no las alcanza.
- Que retomar un test tras cerrar la app sea imprescindible: «Continue» no lo promete.
- Que la guía de instalación pueda esperar: en iPhone conviene instalar antes de acumular progreso.

---

## 6. Decisiones que necesito de ti

1. **Estilo visual.** A «Card table» (recomendada, con la corrección de B) · B «Marked paper» · C «Daily run».
2. **Navegación.** Practise · Review · Progress (recomendada) · solo Practise y Progress, con el repaso en la portada · sin barra inferior.
3. **Lanzamiento.** Web instalable primero (recomendada) · también Google Play desde el principio · Google Play y App Store.
4. **Nota de cada módulo.** Media de los 3 últimos tests terminados (recomendada) · último test, como hoy · porcentaje del contenido ya dominado.
5. **Repaso en Passive y Reported speech.** Dejarlo para después (recomendada) · frases nuevas de la regla fallada · guardar la frase entera para repetirla (cambia lo que se guarda).
6. **Para quién y cómo se cobra.** Gratis mientras se prueba (recomendada) · pago único · suscripción · venta a academias.
7. **Idioma de la interfaz.** Inglés (recomendada) · español · a elegir.
