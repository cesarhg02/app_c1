// Guía de instalación: cómo puede instalar la app este dispositivo y si toca enseñar la tarjeta.
// Solo reglas, sin tocar window: lo que dice el navegador llega como parámetro.

/**
 * - installed: se está usando la app instalada
 * - just-installed: se acaba de instalar y esto sigue siendo la pestaña del navegador
 * - prompt: el navegador deja instalar con un botón (Chrome, Edge, Samsung Internet)
 * - ios-safari: iPhone o iPad con Safari, se instala a mano desde «Compartir»
 * - ios-browser: Chrome, Edge o Firefox en iPhone o iPad con iOS 16.4 o posterior; se instala a mano
 *   desde su «Compartir», como en Safari (decisión de César, 10-12-2026)
 * - ios-other: otro navegador en iPhone o iPad, o uno de esos con iOS anterior; se indica abrirla en Safari
 * - manual: el resto; solo se puede señalar el menú del navegador
 */
export type InstallWay = 'installed' | 'just-installed' | 'prompt' | 'ios-safari' | 'ios-browser' | 'ios-other' | 'manual';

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

/** Navegadores de iOS que, desde iOS 16.4, dejan añadir una web a la pantalla de inicio. */
const CAN_ADD = /CriOS|EdgiOS|FxiOS/;

/** Versión de iOS que dice el navegador («OS 16_4 like Mac OS X»); null si no la dice. */
export function iosVersion(userAgent: string): [number, number] | null {
  const match = /OS (\d+)[_.](\d+)(?:[_.]\d+)? like Mac OS X/.exec(userAgent);
  return match ? [Number(match[1]), Number(match[2])] : null;
}

/** Chrome, Edge o Firefox con iOS 16.4 o posterior. Sin versión conocida, no: se manda a Safari. */
export function canAddFromIosBrowser(userAgent: string): boolean {
  if (!CAN_ADD.test(userAgent)) return false;
  const version = iosVersion(userAgent);
  return version !== null && (version[0] > 16 || (version[0] === 16 && version[1] >= 4));
}

export function installWay(env: InstallEnv): InstallWay {
  if (env.displayStandalone || env.navigatorStandalone === true) return 'installed';
  if (env.justInstalled) return 'just-installed';
  if (env.canPrompt) return 'prompt';
  if (isIos(env.userAgent, env.maxTouchPoints)) {
    if (isIosSafari(env.userAgent)) return 'ios-safari';
    return canAddFromIosBrowser(env.userAgent) ? 'ios-browser' : 'ios-other';
  }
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
  if (way !== 'prompt' && way !== 'ios-safari' && way !== 'ios-browser' && way !== 'ios-other') return false;
  return dismissedAt === null || Math.abs(now - dismissedAt) >= INSTALL_SNOOZE_DAYS * DAY;
}
