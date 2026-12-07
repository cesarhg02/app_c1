import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Sentence } from '../../engine/col';
import { weakestLabels } from '../../history/stats';
import { answered, colReducer, isOver, reviewItems, startCol, toColRecord, type ColState } from './colReducer';
import { COL } from './config';

const sentence = (lab: string, extra: Partial<Sentence> = {}): Sentence => ({
  t: COL.cl.collocations[0],
  sent: `I {V} ${lab}.`,
  fi: 3,
  forms: ['got', 'gotten'],
  model: 'got',
  lab,
  verbs: ['get'],
  ...extra,
});

const items = [sentence('get lost'), sentence('get ready'), sentence('get / do some exercise', { verbs: ['get', 'do'] })];
const start = (mode: 'pick' | 'type') => startCol('cl', mode, items, `cl${mode}`, 1000);
const check = (s: ColState, answer: string | null) => colReducer(s, { type: 'check', answer });
const next = (s: ColState) => colReducer(s, { type: 'next' });

describe('puntuación', () => {
  it('Which verb? acepta cualquiera de los verbos de la frase', () => {
    expect(check(start('pick'), 'get')).toMatchObject({ ok: 1, ko: 0, correct: true });
    expect(check(start('pick'), 'make')).toMatchObject({ ok: 0, ko: 1, correct: false });
    const third = next(check(next(check(start('pick'), 'get')), 'get'));
    expect(check(third, 'do').correct).toBe(true);
  });

  it('Write the form exige la forma, admite variantes y normaliza como el original', () => {
    expect(check(start('type'), '  GOTTEN! ').correct).toBe(true);
    expect(check(start('type'), 'get').correct).toBe(false);
    // el original recorta antes de quitar la puntuación: queda un espacio y no vale
    expect(check(start('type'), 'got .').correct).toBe(false);
  });

  it('ignora respuestas vacías, segundas respuestas y next sin corregir', () => {
    const s = start('type');
    expect(check(s, '   ')).toBe(s);
    expect(check(s, '.')).toBe(s);
    expect(next(s)).toBe(s);
    const done = check(s, 'got');
    expect(check(done, 'made')).toBe(done);
  });

  it("Don't know cuenta como fallo sin respuesta", () => {
    expect(check(start('type'), null)).toMatchObject({ ko: 1, ans: '', fails: [{ you: '', lab: 'get lost' }] });
  });
});

describe('registro', () => {
  it('guarda los campos del artefacto al terminar', () => {
    let s = start('type');
    s = next(check(s, 'got'));
    s = next(check(s, 'made'));
    s = next(check(s, null));
    expect(isOver(s)).toBe(true);
    expect(toColRecord(s, true, 5000)).toEqual({
      id: 't1000', kind: 'cl', scope: 'cltype', at: 1000, cats: [], total: 3, done: 3, ok: 1, ko: 2, ms: 4000,
      complete: true, failed: [], wrong: {}, seen: [],
      fails: [
        { s: 'I ____ get ready.', a: 'got', lab: 'get ready', you: 'made' },
        { s: 'I ____ get / do some exercise.', a: 'got', lab: 'get / do some exercise', you: '' },
      ],
      rseen: { 'get lost': 1, 'get ready': 1, 'get / do some exercise': 1 },
      rfail: { 'get ready': 1, 'get / do some exercise': 1 },
    });
    expect(reviewItems(s.fails)).toEqual(items.slice(1));
  });

  it('al parar cuenta la frase ya corregida y no la que está sin responder', () => {
    expect(answered(start('pick'))).toBe(0);
    expect(answered(check(start('pick'), 'get'))).toBe(1);
    expect(answered(next(check(start('pick'), 'get')))).toBe(1);
  });
});

describe('collocations más falladas', () => {
  it('ordena por ratio de fallos y después por número, solo del módulo pedido', () => {
    const record = (rseen: Record<string, number>, rfail: Record<string, number>) => ({
      ...toColRecord(start('pick'), false),
      rseen,
      rfail,
    });
    const tests = [
      record({ a: 2, b: 1, c: 1, d: 3 }, { a: 1, b: 1 }),
      record({ a: 2, c: 3 }, { a: 1, c: 2 }),
      { ...record({ z: 1 }, { z: 1 }), kind: 'gm' as const },
    ];
    expect(weakestLabels(tests, 'cl')).toEqual([
      { lab: 'b', failed: 1, seen: 1 },
      { lab: 'a', failed: 2, seen: 4 },
      { lab: 'c', failed: 2, seen: 4 },
    ]);
  });
});

describe('configuración de los módulos', () => {
  it.each([
    ['cl', 77, 'get'],
    ['gm', 66, 'give'],
  ] as const)('%s: collocations, formas del original y frases del verbo elegido', (id, total, verb) => {
    const mod = COL[id];
    const source = readFileSync(new URL(`../../../referencia/${id}.js`, import.meta.url), 'utf8');
    expect(mod.vf).toEqual(new Function(`return ${/const VF=(\{.*?\});/.exec(source)![1]}`)());
    expect(mod.collocations).toHaveLength(total);
    const out = mod.gen(20, { [verb]: true });
    expect(out).toHaveLength(20);
    expect(out.every((x) => x.verbs.includes(verb) && x.sent.includes('{V}'))).toBe(true);
  });
});
