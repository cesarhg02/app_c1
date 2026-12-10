// Idioma del primer arranque (decisión de César, 10-12-2026): si no hay idioma elegido, se usa el del
// móvil (español si empieza por «es», si no inglés). Si sale español, una ventana recomienda una vez
// usar la app en inglés.
import type { Storage } from '../storage/localStorage';
import { asLang, type Lang } from '../i18n';

/**
 * Se pone al contestar la ventana. Es del dispositivo y queda fuera de la copia: quien restaura una
 * copia ya trae su idioma, y con idioma guardado la ventana no sale.
 */
export const LANG_ASKED_PREF = 'lang-asked';

/** El primer idioma preferido del navegador decide: español si empieza por «es», si no inglés. */
export function deviceLang(languages: readonly string[] | undefined, language?: string): Lang {
  const first = languages?.find((value) => value.trim() !== '') ?? language ?? '';
  return /^es(?:[-_]|$)/i.test(first.trim()) ? 'es' : 'en';
}

export interface StartLang {
  lang: Lang;
  /** Mostrar la ventana que recomienda el inglés */
  ask: boolean;
}

/** Idioma con el que arranca la app y si hay que preguntar. */
export async function startLang(
  storage: Pick<Storage, 'getPref'>,
  device: Lang,
): Promise<StartLang> {
  const saved = await storage.getPref('lang');
  if (saved !== null) return { lang: asLang(saved), ask: false };
  if (device === 'en') return { lang: 'en', ask: false };
  return { lang: 'es', ask: (await storage.getPref(LANG_ASKED_PREF)) === null };
}

/** Guarda la respuesta: el idioma elegido y que ya se ha preguntado. */
export async function answerLangPrompt(storage: Pick<Storage, 'setPref'>, lang: Lang): Promise<void> {
  await storage.setPref('lang', lang);
  await storage.setPref(LANG_ASKED_PREF, '1');
}

/** Lo que dice el navegador, a salvo de entornos sin `navigator`. */
export const browserLang = (): Lang =>
  typeof navigator === 'undefined' ? 'en' : deviceLang(navigator.languages, navigator.language);
