import { describe, expect, it } from 'vitest';
import { answerLangPrompt, deviceLang, LANG_ASKED_PREF, startLang } from './langPrompt';

const prefs = (initial: Record<string, string> = {}) => {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getPref: async (name: string) => data.get(name) ?? null,
    setPref: async (name: string, value: string) => void data.set(name, value),
  };
};

describe('idioma del móvil', () => {
  it('español si el primer idioma preferido empieza por «es»', () => {
    expect(deviceLang(['es-ES', 'en-US'])).toBe('es');
    expect(deviceLang(['es'])).toBe('es');
    expect(deviceLang(['ES-mx'])).toBe('es');
    expect(deviceLang(['es_419'])).toBe('es');
  });

  it('inglés en cualquier otro caso, aunque el español venga después', () => {
    expect(deviceLang(['en-GB', 'es-ES'])).toBe('en');
    expect(deviceLang(['fr-FR'])).toBe('en');
    expect(deviceLang(['et-EE'])).toBe('en');
    expect(deviceLang(['est'])).toBe('en');
    expect(deviceLang([])).toBe('en');
    expect(deviceLang(undefined)).toBe('en');
  });

  it('sin lista, usa navigator.language', () => {
    expect(deviceLang(undefined, 'es-AR')).toBe('es');
    expect(deviceLang([], 'es')).toBe('es');
    expect(deviceLang([''], 'es')).toBe('es');
    expect(deviceLang(undefined, 'en-US')).toBe('en');
  });
});

describe('cuándo sale la ventana que recomienda el inglés', () => {
  it('móvil en español, sin idioma guardado y sin haber preguntado: español y pregunta', async () => {
    expect(await startLang(prefs(), 'es')).toEqual({ lang: 'es', ask: true });
  });

  it('móvil en inglés: inglés y no pregunta', async () => {
    expect(await startLang(prefs(), 'en')).toEqual({ lang: 'en', ask: false });
  });

  it('con idioma guardado manda ese idioma y no pregunta, sea cual sea el del móvil', async () => {
    expect(await startLang(prefs({ lang: 'en' }), 'es')).toEqual({ lang: 'en', ask: false });
    expect(await startLang(prefs({ lang: 'es' }), 'es')).toEqual({ lang: 'es', ask: false });
    expect(await startLang(prefs({ lang: 'es' }), 'en')).toEqual({ lang: 'es', ask: false });
  });

  it('una vez contestada no vuelve a salir, elija lo que elija', async () => {
    for (const choice of ['en', 'es'] as const) {
      const storage = prefs();
      await answerLangPrompt(storage, choice);
      expect(storage.data.get('lang')).toBe(choice);
      expect(storage.data.get(LANG_ASKED_PREF)).toBe('1');
      expect(await startLang(storage, 'es')).toEqual({ lang: choice, ask: false });
    }
  });

  it('si ya se preguntó pero falta el idioma (p. ej. se cortó al guardar), no insiste', async () => {
    expect(await startLang(prefs({ [LANG_ASKED_PREF]: '1' }), 'es')).toEqual({ lang: 'es', ask: false });
  });
});
