import { describe, expect, it } from 'vitest';
import type { NnItem } from '../../engine/nn';
import {
  answered,
  isOver,
  nnReducer,
  options,
  reviewItems,
  startNn,
  toNnRecord,
  type NnState,
} from './nnReducer';

const pickItems: NnItem[] = [
  { id: 'pick-1', a: 'no', r: 'nn', s: 'I have __ idea.', w: 'not', x: false, sg: false, lab: 'no + noun' },
  { id: 'pick-2', a: 'none', r: 'no', s: 'There is __ left.', w: 'no', x: false, sg: false, lab: 'none' },
  { id: 'pick-3', a: 'not', r: 'nv', s: 'She decided __ to go.', w: 'no', x: false, sg: false, lab: 'no + noun' },
];

const spotItems: NnItem[] = [
  { id: 'spot-ok', a: 'no', r: 'nn', s: '__ problem.', w: 'not', x: false, sg: false, lab: 'no + noun', ok: true, shown: 'no' },
  { id: 'spot-wrong', a: 'no', r: 'nn', s: '__ idea.', w: 'not', x: false, sg: false, lab: 'no + noun', ok: false, shown: 'not' },
];

const start = (mode: 'pick' | 'spot', items = mode === 'pick' ? pickItems : spotItems) =>
  startNn(mode, items, mode === 'pick' ? 'nnpick' : 'nnspot', 1000);
const check = (s: NnState, answer: 'no' | 'none' | 'not' | 'ok') => nnReducer(s, { type: 'check', answer });
const next = (s: NnState) => nnReducer(s, { type: 'next' });

describe('opciones', () => {
  it('pick ofrece no, none y not; spot ofrece ok y las dos palabras distintas de shown', () => {
    expect(options('pick', pickItems[0])).toEqual(['no', 'none', 'not']);
    expect(options('spot', spotItems[0])).toEqual(['ok', 'none', 'not']);
    expect(options('spot', spotItems[1])).toEqual(['ok', 'no', 'none']);
  });
});

describe('puntuación', () => {
  it('pick acierta la palabra correcta y spot acierta ok o la corrección de la frase errónea', () => {
    expect(check(start('pick'), 'no')).toMatchObject({ ok: 1, ko: 0, correct: true, ans: 'no' });
    expect(check(start('spot'), 'ok')).toMatchObject({ ok: 1, ko: 0, correct: true, ans: 'ok' });
    const wrongSpot = next(check(start('spot'), 'ok'));
    expect(check(wrongSpot, 'no')).toMatchObject({ ok: 2, ko: 0, correct: true, ans: 'no' });
  });

  it('una frase errónea en spot falla al responder ok', () => {
    const s = next(check(start('spot'), 'ok'));
    expect(check(s, 'ok')).toMatchObject({ ok: 1, ko: 1, correct: false, ans: 'ok' });
  });

  it('ignora respuestas fuera de options, respuestas repetidas y next antes de responder', () => {
    const s = start('spot');
    expect(check(s, 'no')).toBe(s); // shown no no es una opción en esta frase
    expect(next(s)).toBe(s);
    const done = check(s, 'ok');
    expect(check(done, 'not')).toBe(done);
  });

  it('cuenta rseen y rfail por lab', () => {
    let s = start('pick');
    s = next(check(s, 'not')); // fallo: no + noun
    s = next(check(s, 'none')); // acierto: none
    s = check(s, 'no'); // fallo: no + noun
    expect(s.rseen).toEqual({ 'no + noun': 2, none: 1 });
    expect(s.rfail).toEqual({ 'no + noun': 2 });
  });
});

describe('"Any questions?" admite none y no', () => {
  const item: NnItem = {
    id: 'any', a: 'none', r: 'no', s: '"Any questions?" "__, thanks."', w: 'not', x: false, sg: false, lab: 'none',
  };

  it('en pick puntúan las dos y not falla', () => {
    expect(check(start('pick', [item]), 'none').correct).toBe(true);
    expect(check(start('pick', [item]), 'no').correct).toBe(true);
    expect(check(start('pick', [item]), 'not').correct).toBe(false);
  });

  it('en spot, con not subrayado puntúan las dos; si ya es correcta, solo Correct', () => {
    const wrong = { ...item, ok: false, shown: 'not' as const };
    expect(check(start('spot', [wrong]), 'none').correct).toBe(true);
    expect(check(start('spot', [wrong]), 'no').correct).toBe(true);
    expect(check(start('spot', [wrong]), 'ok').correct).toBe(false);
    const right = { ...item, ok: true, shown: 'none' as const };
    expect(check(start('spot', [right]), 'ok').correct).toBe(true);
    expect(check(start('spot', [right]), 'no').correct).toBe(false);
  });
});

describe('registro', () => {
  it('pick guarda la frase con hueco, la respuesta correcta y la respuesta dada', () => {
    const s = check(start('pick'), 'not');
    expect(toNnRecord(s, false, 2500)).toEqual({
      id: 't1000', kind: 'nn', scope: 'nnpick', at: 1000, cats: [], total: 3, done: 1, ok: 0, ko: 1, ms: 1500,
      complete: false, failed: [], wrong: {}, seen: [],
      fails: [{ s: 'I have ____ idea.', a: 'no', lab: 'no + noun', you: 'not' }],
      rseen: { 'no + noun': 1 }, rfail: { 'no + noun': 1 },
    });
  });

  it('spot guarda la palabra mostrada, la corrección y Correct en you, capitalizando al inicio', () => {
    let s = start('spot');
    s = next(check(s, 'not'));
    s = check(s, 'ok');
    expect(toNnRecord(s, true, 4000)).toMatchObject({
      kind: 'nn', scope: 'nnspot', total: 2, done: 2, ok: 0, ko: 2, complete: true,
      fails: [
        { s: 'No problem.', a: 'Correct', lab: 'no + noun', you: 'not' },
        { s: 'Not idea.', a: 'not → no', lab: 'no + noun', you: 'Correct' },
      ],
    });
  });

  it('reviewItems quita you y conserva los datos de spot, incluidos ok y shown', () => {
    const missed = check(start('spot'), 'not').fails;
    expect(reviewItems(missed)).toEqual([spotItems[0]]);
    expect(reviewItems(missed)[0]).toMatchObject({ ok: true, shown: 'no' });
    expect(reviewItems(missed)[0]).not.toHaveProperty('you');
  });

  it('answered incluye la frase corregida y isOver solo se activa tras avanzar al final', () => {
    let s = start('pick', pickItems.slice(0, 1));
    expect(answered(s)).toBe(0);
    expect(isOver(s)).toBe(false);
    s = check(s, 'no');
    expect(answered(s)).toBe(1);
    expect(isOver(s)).toBe(false);
    s = next(s);
    expect(answered(s)).toBe(1);
    expect(isOver(s)).toBe(true);
  });
});
