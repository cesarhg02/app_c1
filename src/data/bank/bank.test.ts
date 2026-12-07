import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../engine/rng';
import { createGen, readBank } from '../../modules/collocations/bank';
import { colReducer, startCol } from '../../modules/collocations/colReducer';
import { COL } from '../../modules/collocations/config';
import { CL_RAW, GM_RAW } from '../collocations';
import { candidates } from './candidates';
import { CL_BANK } from './cl';
import { GM_BANK } from './gm';

const MODULES = [
  ['cl', CL_BANK, CL_RAW],
  ['gm', GM_BANK, GM_RAW],
] as const;

describe.each(MODULES)('banco de %s', (id, bank, raw) => {
  const mod = COL[id];
  const sentences = readBank(bank, raw, mod.vf);

  it('no tiene ninguna frase que no haya salido del generador', () => {
    const generated = new Set(
      candidates(raw, mod.vf).flatMap((c) => c.sentences.map((x) => `${c.lab}|${x.fi}|${x.sent}`)),
    );
    expect(sentences.filter((x) => !generated.has(`${x.lab}|${x.fi}|${x.sent}`))).toEqual([]);
  });

  it('cubre todas las collocations con al menos 6 frases distintas', () => {
    for (const c of mod.collocations) {
      expect(sentences.filter((x) => x.lab === c.lab).length, c.lab).toBeGreaterThanOrEqual(6);
    }
    expect(new Set(sentences.map((x) => x.sent)).size).toBe(sentences.length);
  });

  it('solo admite verbos del módulo, sin repetirlos', () => {
    for (const x of sentences) {
      expect(x.sent.split('{V}'), x.sent).toHaveLength(2);
      expect(x.verbs.every((v) => mod.verbs.includes(v)), x.sent).toBe(true);
      expect(new Set(x.verbs).size, x.sent).toBe(x.verbs.length);
      expect(x.forms).toContain(x.model);
    }
  });

  it('con cualquier combinación de verbos da n frases sin repetir y de los verbos elegidos', () => {
    const gen = createGen(sentences, mulberry32(7));
    for (let mask = 1; mask < 1 << mod.verbs.length; mask++) {
      const selection = Object.fromEntries(mod.verbs.map((v, i) => [v, !!(mask & (1 << i))]));
      const pool = mod.collocations.filter((c) => c.v.some((v) => selection[v])).length;
      for (const n of [10, 20, 30]) {
        const out = gen(n, selection);
        expect(out).toHaveLength(n);
        expect(new Set(out.map((x) => x.sent)).size).toBe(n);
        expect(out.every((x) => x.t.v.some((v) => selection[v]))).toBe(true);
        // No repite collocation mientras queden otras sin salir.
        expect(new Set(out.map((x) => x.lab)).size).toBe(Math.min(n, pool));
        for (const x of out) expect(out.filter((y) => y.lab === x.lab).length).toBeLessThanOrEqual(3);
      }
    }
  });
});

describe('frases con dos respuestas', () => {
  const sentences = readBank(CL_BANK, CL_RAW, COL.cl.vf);
  const degree = sentences.find((x) => x.lab.includes('degree') && x.fi === 3 && x.verbs.includes('get'))!;
  const check = (mode: 'pick' | 'type', answer: string) =>
    colReducer(startCol('cl', mode, [degree], `cl${mode}`, 0), { type: 'check', answer }).correct;

  it('valen los dos verbos y sus formas', () => {
    expect(degree.model).toBe('done');
    expect(check('pick', 'do')).toBe(true);
    expect(check('pick', 'get')).toBe(true);
    expect(check('pick', 'make')).toBe(false);
    expect(check('type', 'done')).toBe(true);
    expect(check('type', 'got')).toBe(true);
    expect(check('type', 'gotten')).toBe(true);
    expect(check('type', 'made')).toBe(false);
  });
});
