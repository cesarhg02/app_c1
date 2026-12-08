import { describe, expect, it } from 'vitest';
import type { RsItem } from '../../engine/rs';
import {
  answered, isOver, reviewItems, rsReducer, startRs, toRsRecord, type RsState,
} from './rsReducer';

const makeItem = (ty: RsItem['ty'], rule: string): RsItem => ({
  ty, who: 'Anna', d: '“I was ill.”', frame: 'Anna said', model: 'she had been ill',
  parts: [[{ t: 'she', b: true }], [{ t: 'had been', b: true }], [{ t: 'ill', b: false }]],
  acc: ['she had been ill'], rules: [rule], also: '', chg: [],
});

const items = [makeItem('s', 'Past continuous → past perfect continuous'), makeItem('q', 'Yes/no question → if / whether'), makeItem('c', 'Imperative → told me to')];
const start = (xs = items) => startRs(xs, 'rsset', 1000);
const check = (s: RsState, answer: string, pass = false) => rsReducer(s, { type: 'check', answer, ...(pass ? { pass: true } : {}) });
const next = (s: RsState) => rsReducer(s, { type: 'next' });

describe('startRs', () => {
  it('initializes the test and collects types in order without duplicates', () => {
    expect(start([items[0], items[1], items[0], items[2]])).toMatchObject({
      id: 't1000', scope: 'rsset', at: 1000, types: ['s', 'q', 'c'], i: 0,
      ok: 0, ko: 0, done: false, ans: '', correct: false, fails: [], rseen: {}, rfail: {},
    });
  });
});

describe('correction', () => {
  it('counts correct and incorrect answers', () => {
    expect(check(start(), 'she had been ill')).toMatchObject({ done: true, ans: 'she had been ill', correct: true, ok: 1, ko: 0, fails: [] });
    expect(check(start(), 'she was ill')).toMatchObject({ done: true, ans: 'she was ill', correct: false, ok: 0, ko: 1, fails: [{ you: 'she was ill' }] });
  });
  it('records Don’t know as a missed blank answer', () => {
    expect(check(start(), '', true)).toMatchObject({ done: true, ans: '', correct: false, ko: 1, fails: [{ you: '' }] });
  });
  it('ignores a blank answer unless passed', () => {
    const s = start();
    expect(check(s, '   ')).toBe(s);
  });
  it('does not correct twice and advances only after correction', () => {
    const initial = start();
    expect(next(initial)).toBe(initial);
    const done = check(initial, 'she had been ill');
    expect(check(done, 'wrong')).toBe(done);
    expect(next(done)).toMatchObject({ i: 1, done: false, ans: '', correct: false, ok: 1, ko: 0 });
  });
  it('counts each rule as seen and failed', () => {
    let s = start();
    s = next(check(s, 'wrong'));
    s = next(check(s, 'she had been ill'));
    s = check(s, '', true);
    expect(s.rseen).toEqual({ 'Past continuous → past perfect continuous': 1, 'Yes/no question → if / whether': 1, 'Imperative → told me to': 1 });
    expect(s.rfail).toEqual({ 'Past continuous → past perfect continuous': 1, 'Imperative → told me to': 1 });
  });
});

describe('record and review', () => {
  it('saves kind, categories and failures with d, who, a and you', () => {
    const record = toRsRecord(check(start(), 'wrong'), false, 2500);
    expect(record).toMatchObject({ id: 't1000', kind: 'rs', scope: 'rsset', at: 1000, cats: ['s', 'q', 'c'], total: 3, done: 1, ok: 0, ko: 1, ms: 1500, complete: false,
      fails: [{ d: '“I was ill.”', who: 'Anna', a: 'Anna said she had been ill', you: 'wrong' }],
    });
  });
  it('reviewItems removes you and preserves the generated item', () => {
    const reviewed = reviewItems(check(start(), 'wrong').fails);
    expect(reviewed).toEqual([items[0]]);
    expect(reviewed[0]).not.toHaveProperty('you');
  });
  it('answered and isOver reflect correction and advancement', () => {
    let s = start([items[0]]);
    expect(answered(s)).toBe(0);
    expect(isOver(s)).toBe(false);
    s = check(s, 'she had been ill');
    expect(answered(s)).toBe(1);
    expect(isOver(s)).toBe(false);
    s = next(s);
    expect(answered(s)).toBe(1);
    expect(isOver(s)).toBe(true);
  });
});
