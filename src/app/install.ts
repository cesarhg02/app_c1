// Guía de instalación: cómo puede instalar la app este dispositivo y si toca enseñar la tarjeta.
// Solo reglas, sin tocar window: lo que dice el navegador llega como parámetro.

/**
 * - installed: se está usando la app instalada
 * - just-installed: se acaba de instalar y esto sigue siendo la pestaña del navegador
 * - prompt: el navegador deja instalar con un botón (Chrome, Edge, Samsung Internet)
 * - ios-safari: iPhone o iPad con Safari, se instala a mano desde «Compartir»
 * - ios-other: otro navegador en iPhone o iPad; se indica abrirla en Safari
 * - manual: el resto; solo se puede señalar el menú del navegador
 */
export type InstallWay = 'installed' | 'just-installed' | 'prompt' | 'ios-safari' | 'ios-other' | 'manual';

export interface InstallEnv {
  /** matchMedia('(display-mode: standalone)') */
  displayStandalone: boolean;
  /** navigator.standalone (solo Safari en iOS) */
  navigatorStandalone: boolean | undefined;
  userAgent: string;
  maxTouchPoints: number;
  /** Ha llegado el evento beforeinstallprompt y no se ha gastado */
  canPrompt: boolean;
  /** Se ha instalado desde que se abrió esta página */
  justInstalled: boolean;
}

/** iPhone, iPad y iPod. El iPad se presenta como un Mac, pero con pantalla táctil. */
export const isIos = (userAgent: string, maxTouchPoints: number): boolean =>
  /iP(hone|ad|od)/.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1);

// Otros navegadores de iOS que se hacen pasar en parte por Safari. Los navegadores de dentro de otras
// apps (Instagram, Facebook…) no suelen decir «Version/… Safari/» y caen solos en «otro».
const NOT_SAFARI = /CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|GSA\/|DuckDuckGo|Ddg\/|YaBrowser/;

export const isIosSafari = (userAgent: string): boolean =>
  /Version\/[\d.]+.*Safari\//.test(userAgent) && !NOT_SAFARI.test(userAgent);

export function installWay(env: InstallEnv): InstallWay {
  if (env.displayStandalone || env.navigatorStandalone === true) return 'installed';
  if (env.justInstalled) return 'just-installed';
  if (env.canPrompt) return 'prompt';
  if (isIos(env.userAgent, env.maxTouchPoints)) return isIosSafari(env.userAgent) ? 'ios-safari' : 'ios-other';
  return 'manual';
}

/** Preferencia con la fecha (ms) en que se cerró la tarjeta. Es de cada dispositivo: no viaja en la copia. */
export const INSTALL_PREF = 'install-dismissed';
export const INSTALL_SNOOZE_DAYS = 30;
const DAY = 24 * 60 * 60 * 1000;

export function parseDismissed(value: string | null): number | null {
  const ms = Number(value);
  return value !== null && Number.isFinite(ms) && ms > 0 ? ms : null;
}

/**
 * La tarjeta de la portada solo sale cuando hay algo concreto que ofrecer. En «manual» no: Chrome
 * tampoco ofrece instalar cuando la app ya está instalada, y se insistiría a quien ya la tiene.
 * La distancia se mide en los dos sentidos: un reloj atrasado no la resucita, y una fecha disparatada
 * no la esconde para siempre.
 */
export function showInstallCard(way: InstallWay, dismissedAt: number | null, now: number): boolean {
  if (way !== 'prompt' && way !== 'ios-safari' && way !== 'ios-other') return false;
  return dismissedAt === null || Math.abs(now - dismissedAt) >= INSTALL_SNOOZE_DAYS * DAY;
}
