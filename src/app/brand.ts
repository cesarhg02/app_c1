// Nombre de la app en UN solo sitio. El día que César elija el nombre definitivo,
// se cambia aquí y llega al manifest, al <title>, a las etiquetas para compartir y a la interfaz.
// Sin imports: lo lee también vite.config.ts al compilar.
export const BRAND = {
  /** Nombre completo: pestaña, pantalla de instalación, portada. */
  name: 'C1 English practice',
  /** Nombre corto: debajo del icono en el móvil. */
  shortName: 'C1 practice',
  /** Frase para el manifest y para buscadores / WhatsApp. */
  description: 'Grammar and vocabulary',
  /** Descripción larga para buscadores y para el texto al compartir el enlace (50–160 caracteres). */
  summary: 'Practice for the Cambridge C1 English exam: dependent prepositions, collocations, passive voice, reported speech and more. Works offline.',
  /** Color de la barra y de la pantalla de arranque al instalar: el fondo del tema claro (--bg en global.css). */
  themeColor: '#f2f0eb',
} as const;
