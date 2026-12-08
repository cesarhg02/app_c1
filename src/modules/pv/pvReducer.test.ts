import { describe, expect, it } from 'vitest';
import type { PvItem } from '../../engine/pv';
import {
  answered,
  isOver,
  pvReducer,
  reviewItems,
  startPv,
  toPvRecord,
  type PvState,
} from './pvReducer';

const makeItem = (ty: PvItem['ty'], rule: string, d = 'Someone wrote the book.'): PvItem => ({
  ty,
  lab: 'Rewrite in the passive',
  d,
  frame: 'The book',
  model: 'was written by Alex',
  parts: [{ t: 'was written by Alex', b: true }],
  acc: ['was written by alex'],
  rules: [rule],
  also: '',
});

const items = [makeItem('b', 'Past simple passive'), makeItem('i', 'Personal passive'), makeItem('c', 'Causative')];
const start = (xs = items) => startPv(xs, 'pvset', 1000);
const check = (s: PvState, answer: string, pass = false) =>
  pvReducer(s, { type: 'check', answer, ...(pass ? { pass: true } : {}) });
const next = (s: PvState) => pvReducer(s, { type: 'next' });

describe('startPv', () => {
  it('inicializa el test y recoge los tipos en orden, sin duplicados', () => {
    const s = start([items[0], items[1], items[0], items[2]]);

    expect(s).toMatchObject({
      id: 't1000', scope: 'pvset', at: 1000, types: ['b', 'i', 'c'], i: 0,
      ok: 0, ko: 0, done: false, ans: '', correct: false, warn: null,
      fails: [], rseen: {}, rfail: {},
    });
  });
});

describe('corrección', () => {
  it('cuenta una respuesta correcta y una incorrecta', () => {
    const ok = check(start(), 'was written by Alex');
    expect(ok).toMatchObject({ done: true, ans: 'was written by Alex', correct: true, ok: 1, ko: 0, fails: [] });

    const wrong = check(start(), 'was wrote by Alex');
    expect(wrong).toMatchObject({ done: true, ans: 'was wrote by Alex', correct: false, ok: 0, ko: 1 });
    expect(wrong.fails).toHaveLength(1);
  });

  it('Don’t know registra un fallo con respuesta vacía', () => {
    const s = check(start(), '', true);

    expect(s).toMatchObject({ done: true, ans: '', correct: false, ok: 0, ko: 1 });
    expect(s.fails[0].you).toBe('');
  });

  it('ignora una respuesta vacía sin pass', () => {
    const s = start();
    expect(check(s, '   ')).toBe(s);
  });

  it('no corrige dos veces la misma frase y solo avanza después de corregir', () => {
    const initial = start();
    expect(next(initial)).toBe(initial);

    const done = check(initial, 'was written by Alex');
    expect(check(done, 'was wrote')).toBe(done);
    const advanced = next(done);
    expect(advanced).toMatchObject({ i: 1, done: false, ans: '', correct: false, ok: 1, ko: 0 });
  });

  it('suma rseen por regla corregida y rfail solo por regla fallada', () => {
    let s = start();
    s = next(check(s, 'wrong answer'));
    s = next(check(s, 'was written by Alex'));
    s = check(s, '', true);

    expect(s.rseen).toEqual({ 'Past simple passive': 1, 'Personal passive': 1, Causative: 1 });
    expect(s.rfail).toEqual({ 'Past simple passive': 1, Causative: 1 });
  });
});

describe('registro y repaso', () => {
  it('toPvRecord guarda kind, cats y fallos con d, a y you', () => {
    const s = check(start(), 'wrong answer');
    const record = toPvRecord(s, false, 2500);

    expect(record).toMatchObject({
      id: 't1000', kind: 'pv', scope: 'pvset', at: 1000, cats: ['b', 'i', 'c'],
      total: 3, done: 1, ok: 0, ko: 1, ms: 1500, complete: false,
      fails: [{ d: 'Someone wrote the book.', a: 'The book was written by Alex', you: 'wrong answer' }],
    });
  });

  it('reviewItems quita you y conserva los datos de la frase', () => {
    const missed = check(start(), 'wrong answer').fails;
    const reviewed = reviewItems(missed);

    expect(reviewed).toEqual([items[0]]);
    expect(reviewed[0]).not.toHaveProperty('you');
  });

  it('answered e isOver reflejan la corrección y el avance', () => {
    let s = start([items[0]]);
    expect(answered(s)).toBe(0);
    expect(isOver(s)).toBe(false);
    s = check(s, 'was written by Alex');
    expect(answered(s)).toBe(1);
    expect(isOver(s)).toBe(false);
    s = next(s);
    expect(answered(s)).toBe(1);
    expect(isOver(s)).toBe(true);
  });
});
