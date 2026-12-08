import { describe, expect, it } from 'vitest';
import type { Kind, TestRecord } from '../storage/types';
import { lastPractice } from './lastPractice';

const test = (kind: Kind, scope: string, total: number, cats: string[] = []): TestRecord => ({
  id: `${kind}${scope}`, kind, scope, at: 1, cats, total, done: 1, ok: 1, ko: 0, ms: 1,
  complete: true, failed: [], wrong: {}, seen: [],
});

describe('lastPractice', () => {
  it('sin historial no hay nada que continuar', () => {
    expect(lastPractice([])).toBeNull();
  });

  it('salta los repasos', () => {
    expect(lastPractice([test('cl', 'cltype', 10), test('select', 'review', 3, ['v'])])).toEqual({ part: 'cl', mode: 'type', count: 10 });
  });

  it('recupera modo, categorías y cantidad de las tarjetas', () => {
    expect(lastPractice([test('write', 'sample', 20, ['v', 'n'])])).toEqual({ part: 'prep', mode: 'write', cats: ['v', 'n'], size: 20, count: 20 });
    expect(lastPractice([test('select', 'full', 125, ['v'])])).toMatchObject({ size: 0, count: 125 });
  });

  it('recupera modo o tipos de los módulos de frases', () => {
    expect(lastPractice([test('nn', 'nnspot', 30)])).toEqual({ part: 'nn', mode: 'spot', count: 30 });
    expect(lastPractice([test('rs', 'rsset', 20, ['s', 'q'])])).toEqual({ part: 'rs', types: ['s', 'q'], count: 20 });
  });
});
