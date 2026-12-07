import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../engine/rng';
import { CARDS, slotsOf } from './cards';
import { currentCard, isOver, pickIds, startTest, testReducer, toRecord, type TestState } from './testReducer';

const ALL = { v: true, n: true, a: true };
const one = CARDS.find((c) => slotsOf(c).length === 1 && slotsOf(c)[0].length === 1)!;
const two = CARDS.find((c) => slotsOf(c).length === 2)!;
const either = CARDS.find((c) => slotsOf(c)[0].length > 1)!;

const start = (...ids: string[]) => startTest(ids, 'full', 'write', 1000, mulberry32(1));
const submit = (s: TestState, answer: string) => testReducer(s, { type: 'submit', answer });
const next = (s: TestState) => testReducer(s, { type: 'next' });
const right = (s: TestState) => slotsOf(currentCard(s)!)[s.g][0];

describe('selección de tarjetas', () => {
  it('respeta categorías y tamaño sin repetir', () => {
    expect(pickIds(ALL, 0)).toHaveLength(CARDS.length);
    const ids = pickIds({ v: false, n: true, a: false }, 40);
    expect(ids).toHaveLength(CARDS.filter((c) => c.k === 'n').length < 40 ? CARDS.filter((c) => c.k === 'n').length : 40);
    expect(ids.every((id) => id.startsWith('n:'))).toBe(true);
    expect(new Set(pickIds(ALL, 20)).size).toBe(20);
  });

  it('anota las categorías presentes', () => {
    expect(start(one.id).cats).toEqual([one.k]);
  });
});

describe('puntuación', () => {
  it('acepta mayúsculas y espacios de más', () => {
    const s = submit(start(one.id), `  ${slotsOf(one)[0][0].toUpperCase()}  `);
    expect(s).toMatchObject({ done: true, ok: true, wrong: {} });
  });

  it('ignora respuestas vacías y las que llegan con la tarjeta ya corregida', () => {
    const s = start(one.id);
    expect(submit(s, '   ')).toBe(s);
    expect(next(s)).toBe(s);
    const done = submit(s, 'zzz');
    expect(submit(done, right(s))).toBe(done);
    expect(testReducer(done, { type: 'pass' })).toBe(done);
  });

  it('exige los dos huecos en orden', () => {
    const s = start(two.id);
    const half = submit(s, right(s));
    expect(half).toMatchObject({ g: 1, done: false });
    expect(submit(half, right(half))).toMatchObject({ done: true, ok: true });
    const bad = submit(half, 'zzz');
    expect(bad).toMatchObject({ done: true, ok: false });
    expect(bad.wrong[two.id]).toBe(`${slotsOf(two)[0][0]} … zzz`);
  });

  it('da por buena cualquiera de las alternativas', () => {
    for (const answer of slotsOf(either)[0]) {
      const s = submit(start(either.id), answer);
      expect(s.g).toBe(1);
    }
  });

  it("\"Don't know\" cuenta como fallo", () => {
    const s = testReducer(start(one.id), { type: 'pass' });
    expect(s).toMatchObject({ done: true, ok: false });
    expect(s.wrong[one.id]).toBe('—');
  });
});

describe('registro', () => {
  it('recoge aciertos, fallos y vistas de un test completo', () => {
    let s = start(one.id, two.id);
    const first = s.queue[0];
    while (s.g < slotsOf(currentCard(s)!).length && !s.done) s = submit(s, right(s));
    s = next(s);
    const second = s.queue[1];
    s = next(submit(s, 'zzz'));
    expect(isOver(s)).toBe(true);
    expect(next(s)).toBe(s);
    expect(toRecord(s, true, 6000)).toEqual({
      id: 't1000', kind: 'write', scope: 'full', at: 1000, cats: s.cats, total: 2, done: 2, ok: 1, ko: 1,
      ms: 5000, complete: true, failed: [second], wrong: { [second]: 'zzz' }, seen: [first, second],
    });
  });

  it('un test a medias solo cuenta las tarjetas pasadas', () => {
    let s = start(one.id, two.id);
    s = next(testReducer(s, { type: 'pass' }));
    expect(toRecord(s, false, 2000)).toMatchObject({ total: 2, done: 1, ok: 0, ko: 1, complete: false });
  });
});
