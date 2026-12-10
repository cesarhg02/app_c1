// Datos de quien publica la app, para Privacy, Terms y el correo de «Report a mistake».
// ES EL ÚNICO SITIO QUE HAY QUE RELLENAR. Falta el correo: mientras siga entre corchetes, la línea
// de contacto de Privacy y Terms y el botón de avisar de un error no salen.

export interface Owner {
  /** Nombre legal de quien responde de la app */
  name: string;
  /** Correo de contacto */
  email: string;
  /** País, como se escribe en cada idioma (p. ej. «Spain» y «España») */
  country: { en: string; es: string };
  /** Quién sirve los archivos de la app. Cambiarlo al mudarse de alojamiento. */
  host: string;
  /** Fecha de la última versión de los textos legales (AAAA-MM-DD). Cambiarla al tocarlos. */
  legalDate: string;
}

export const OWNER: Owner = {
  name: 'César Hiraldo',
  email: '[EMAIL]',
  country: { en: 'Spain', es: 'España' },
  host: 'GitHub Pages',
  legalDate: '2026-12-10',
};

/** ¿Es una dirección de correo de verdad y no el marcador (o un hueco)? */
export const hasEmail = (email: string): boolean => /^[^\s@[\]<>,;?&]+@[^\s@[\]<>,;?&]+\.[^\s@[\]<>,;?&]+$/.test(email);
