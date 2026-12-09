// Datos de quien publica la app, para Privacy, Terms y el correo de «Report a mistake».
// ES EL ÚNICO SITIO QUE HAY QUE RELLENAR. Mientras un valor siga entre corchetes es un marcador:
// las pantallas legales lo enseñan tal cual y el botón de avisar de un error no sale.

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
  name: '[NOMBRE]',
  email: '[EMAIL]',
  country: { en: '[PAÍS]', es: '[PAÍS]' },
  host: 'GitHub Pages',
  legalDate: '2026-12-09',
};

/** ¿Es una dirección de correo de verdad y no el marcador (o un hueco)? */
export const hasEmail = (email: string): boolean => /^[^\s@[\]<>,;?&]+@[^\s@[\]<>,;?&]+\.[^\s@[\]<>,;?&]+$/.test(email);
