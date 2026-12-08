import { describe, expect, it } from 'vitest';
import type { Kind, TestRecord } from '../storage/types';
import { cardStates, collocationStates, mastered, pendingIds, recentAverage, ruleStates, share } from './progress';

let n = 0;
const test = (kind: Kind, extra: Partial<TestRecord> = {}): TestRecord => ({
  id: `t${++n}`, kind, scope: 'full', at: n, cats: [], total: 10, done: 10, ok: 10, ko: 0, ms: 1,
  complete: true, failed: [], wrong: {}, seen: [], ...extra,
});

const card = (ok: boolean, kind: Kind = 'select') => test(kind, { seen: ['v:a'], failed: ok ? [] : ['v:a'] });
const col = (seen: number, failed = 0) => test('cl', { rseen: { 'make a bed': seen }, rfail: failed ? { 'make a bed': failed } : {} });
const rule = (seen: number, failed = 0) => test('nn', { rseen: { r: seen }, rfail: failed ? { r: failed } : {} });

describe('tarjetas', () => {
  it('se domina con 3 aciertos seguidos, sumando los dos modos', () => {
    const states = cardStates([card(true), card(true, 'write'), card(true)]);
    expect(mastered(states, ['v:a', 'v:b'])).toBe(1);
  });

  it('un fallo posterior la devuelve a no dominada y a pendiente', () => {
    const states = cardStates([card(true), card(true), card(true), card(false)]);
    expect(mastered(states, ['v:a'])).toBe(0);
    expect(pendingIds(states, ['v:a'])).toEqual(['v:a']);
  });

  it('un fallo sale del repaso solo al quedar dominada', () => {
    expect(pendingIds(cardStates([card(false), card(true), card(true)]), ['v:a'])).toEqual(['v:a']);
    expect(pendingIds(cardStates([card(false), card(true), card(true), card(true)]), ['v:a'])).toEqual([]);
  });

  it('lo acertado sin haber fallado nunca no está pendiente', () => {
    expect(pendingIds(cardStates([card(true)]), ['v:a'])).toEqual([]);
  });
});

describe('collocations', () => {
  it('cuenta las veces vistas en un test sin fallos', () => {
    expect(mastered(collocationStates([col(2), col(1)], 'cl'), ['make a bed'])).toBe(1);
  });

  it('un test con algún fallo deja la racha a cero', () => {
    const states = collocationStates([col(3), col(3, 1), col(2)], 'cl');
    expect(mastered(states, ['make a bed'])).toBe(0);
    expect(pendingIds(states, ['make a bed'])).toEqual(['make a bed']);
  });

  it('no mezcla módulos', () => {
    expect(collocationStates([col(3)], 'gm').size).toBe(0);
  });
});

describe('reglas', () => {
  it('salen tras 2 tests seguidos sin fallo, no por veces vistas', () => {
    expect(pendingIds(ruleStates([rule(1, 1), rule(5)]), ['r'])).toEqual(['r']);
    expect(pendingIds(ruleStates([rule(1, 1), rule(1), rule(1)]), ['r'])).toEqual([]);
  });

  it('un test donde la regla no aparece no cuenta ni rompe la racha', () => {
    expect(pendingIds(ruleStates([rule(1, 1), rule(1), test('nn', { rseen: {} }), rule(1)]), ['r'])).toEqual([]);
  });
});

describe('media y porcentaje', () => {
  it('promedia los 3 últimos tests terminados', () => {
    const tests = [10, 5, 6, 7].map((ok) => test('rs', { ok }));
    tests.push(test('rs', { ok: 0, complete: false }));
    expect(recentAverage(tests, ['rs'])).toBe(60);
    expect(recentAverage(tests, ['pv'])).toBeNull();
  });

  it('los repasos no cuentan en la media', () => {
    const tests = [9, 8, 7].map((ok) => test('nn', { ok, scope: 'nnpick' }));
    tests.push(test('nn', { ok: 1, scope: 'nnreview' }), test('select', { ok: 1, scope: 'review' }));
    expect(recentAverage(tests, ['nn'])).toBe(80);
    expect(recentAverage(tests, ['select'])).toBeNull();
  });

  it('no redondea a 0 % ni a 100 % antes de tiempo', () => {
    expect(share(1, 300)).toBe(1);
    expect(share(299, 300)).toBe(99);
    expect(share(300, 300)).toBe(100);
    expect(share(0, 300)).toBe(0);
  });
});
