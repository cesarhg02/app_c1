// Todo nombre de regla o consigna que puedan sacar los generadores tiene versión en español.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { RULES } from '../data/nn';
import { TYPES as PV_TYPES } from '../data/pv';
import { TYPES as RS_TYPES } from '../data/rs';
import { createPvGen } from '../engine/pv';
import { createRsGen } from '../engine/rs';
import { mulberry32 } from '../engine/rng';
import { pvType, ruleName, ruleText, rsType } from './content';
import { setLang } from './index';

/** Cambios de palabra a palabra (tiempos y expresiones en inglés): se muestran igual. */
const LANGUAGE_NEUTRAL = /^[a-zI0-9' /]+ → [a-zI0-9' /]+$/;
const SAME_IN_BOTH = ['going to be + pp', 'here → there', 'this → that'];

describe('reglas en español', () => {
  beforeAll(() => setLang('es'));
  afterAll(() => setLang('en'));

  it('traduce lo que generan passive y reported speech', () => {
    const labels = new Set<string>();
    const pv = createPvGen(mulberry32(1));
    const rs = createRsGen(mulberry32(1));
    for (let i = 0; i < 60; i++) {
      for (const item of pv(30, ['b', 'i', 'c'])) [item.lab, ...item.rules, ...(item.also ? [item.also] : [])].forEach((x) => labels.add(x));
      for (const item of rs(30, ['s', 'q', 'c'])) item.rules.forEach((x) => labels.add(x));
    }
    const untranslated = [...labels].filter((x) => ruleName(x) === x && !SAME_IN_BOTH.includes(x) && !LANGUAGE_NEUTRAL.test(x));
    expect(untranslated).toEqual([]);
    expect(labels.size).toBeGreaterThan(40);
  });

  it('traduce las reglas de no / none / not y los tipos', () => {
    for (const [id, rule] of Object.entries(RULES)) {
      expect(ruleText(id as keyof typeof RULES)).not.toBe(rule.d);
      if (rule.t !== 'none') expect(ruleName(rule.t)).not.toBe(rule.t);
    }
    for (const [id, english] of Object.entries(PV_TYPES)) expect(pvType(id, english)).toHaveLength(2);
    for (const [id, english] of Object.entries(RS_TYPES)) expect(rsType(id, english)).toHaveLength(2);
  });

  it('en inglés no cambia nada', () => {
    setLang('en');
    expect(ruleName('Pronouns & possessives')).toBe('Pronouns & possessives');
    expect(ruleText('nn')).toBe(RULES.nn.d);
    setLang('es');
  });
});
