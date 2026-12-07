import { describe, expect, it } from 'vitest';
import type { TestRecord } from '../storage/types';
import { fmtTime, pct, statsFor, weakest } from './stats';

const rec = (at: number, seen: string[], failed: string[], extra: Partial<TestRecord> = {}): TestRecord => ({
  id: 't' + at, at, kind: 'select', scope: 'full', cats: [], total: seen.length, done: seen.length,
  ok: seen.length - failed.length, ko: failed.length, ms: 0, complete: true, failed, wrong: {}, seen,
  ...extra,
});

const all = () => true;

describe('estadísticas', () => {
  it('calcula el porcentaje redondeado y 0 si no se respondió nada', () => {
    expect(pct({ ok: 2, done: 3 })).toBe(67);
    expect(pct({ ok: 0, done: 0 })).toBe(0);
  });

  it('ordena las peores por ratio y después por número de fallos', () => {
    const tests = [rec(1, ['a', 'b', 'c', 'd'], ['a', 'b', 'c']), rec(2, ['a', 'b', 'c', 'd'], ['b', 'c']), rec(3, ['c'], ['c'])];
    expect(weakest(tests, 'select', all)).toEqual([
      { id: 'c', failed: 3, seen: 3 },
      { id: 'b', failed: 2, seen: 2 },
      { id: 'a', failed: 1, seen: 2 },
    ]);
  });

  it('separa por tipo, descarta ids desconocidas y limita a 12', () => {
    const ids = Array.from({ length: 20 }, (_, i) => 'x' + i);
    const tests = [rec(1, ids, ids), rec(2, ['w'], ['w'], { kind: 'write' })];
    expect(weakest(tests, 'select', all)).toHaveLength(12);
    expect(weakest(tests, 'write', all).map((w) => w.id)).toEqual(['w']);
    expect(weakest(tests, 'write', () => false)).toEqual([]);
  });

  it('resume los tests de un módulo ignorando los vacíos', () => {
    const tests = [rec(1, ['a'], []), rec(2, ['a', 'b'], ['a'], { kind: 'write' }), rec(3, [], [])];
    expect(statsFor(tests, ['select', 'write'])).toEqual({ n: 2, last: 50 });
    expect(statsFor(tests, ['rs'])).toBeNull();
  });

  it('formatea la duración', () => {
    expect(fmtTime(59_400)).toBe('59 s');
    expect(fmtTime(65_000)).toBe('1 min 05 s');
  });
});
