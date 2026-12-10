import { afterEach, describe, expect, it } from 'vitest';
import { noStreakText, streakRuleText } from './streakText';
import { STREAK_RULES } from '../history/streakRules';
import { setLang } from '../i18n';

afterEach(() => setLang('en'));

describe('textos de la racha', () => {
  it('explican el mínimo de 10 preguntas en inglés y español', () => {
    setLang('en');
    expect(streakRuleText()).toContain('a test of 10+ questions, reviews included');
    expect(noStreakText()).toBe('Finish a test of 10+ questions to start a streak');
    setLang('es');
    expect(streakRuleText()).toContain('un test de 10 preguntas o más, repasos incluidos');
    expect(noStreakText()).toBe('Termina un test de 10 preguntas o más para empezar una racha');
  });

  it('dicen que se pueden faltar 2 días de cada 7', () => {
    setLang('en');
    expect(streakRuleText()).toContain('You can miss 2 days in every 7 without losing the streak.');
    setLang('es');
    expect(streakRuleText()).toContain('Puedes faltar 2 días de cada 7 sin perder la racha.');
  });

  it('sin mínimo vuelven a la frase corta', () => {
    setLang('en');
    expect(noStreakText({ ...STREAK_RULES, minAnswers: 1 })).toBe('Finish a test to start a streak');
  });
});
