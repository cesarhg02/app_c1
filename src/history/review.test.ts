import { describe, expect, it } from 'vitest';
import { RULES } from '../data/nn';
import { createNnGen } from '../engine/nn';
import { mulberry32 } from '../engine/rng';
import { COL } from '../modules/collocations/config';
import { CARDS } from '../modules/prepositions/cards';
import type { Kind, TestRecord } from '../storage/types';
import { reviewQueue } from './review';

const record = (kind: Kind, extra: Partial<TestRecord>): TestRecord => ({
  id: kind, kind, scope: 'full', at: 1, cats: [], total: 1, done: 1, ok: 0, ko: 1, ms: 1,
  complete: true, failed: [], wrong: {}, seen: [], ...extra,
});

describe('reviewQueue', () => {
  it('sin fallos no hay nada pendiente', () => {
    expect(reviewQueue([])).toEqual([]);
  });

  it('junta lo fallado de cada módulo e ignora lo que ya no existe', () => {
    const id = CARDS[0].id;
    const lab = COL.cl.collocations[0].lab;
    const rule = Object.values(RULES)[0].t;
    const queue = reviewQueue([
      record('select', { seen: [id, 'v:ya no existe'], failed: [id, 'v:ya no existe'] }),
      record('cl', { rseen: { [lab]: 1 }, rfail: { [lab]: 1 } }),
      record('nn', { rseen: { [rule]: 1 }, rfail: { [rule]: 1 } }),
      record('rs', { rseen: { x: 1 }, rfail: { x: 1 } }),
    ]);
    expect(queue.map((q) => [q.part, q.items.map((i) => i.id)])).toEqual([['prep', [id]], ['cl', [lab]], ['nn', [rule]]]);
    expect(queue[0].items[0].text).toBe(CARDS[0].plain);
  });
});

describe('frases de repaso', () => {
  it('collocations: una frase por cada una pedida', () => {
    for (const mod of [COL.cl, COL.gm]) {
      const labels = mod.collocations.map((c) => c.lab);
      expect(mod.pick(labels, 1000).map((s) => s.lab).sort()).toEqual([...labels].sort());
      expect(mod.pick(labels, 5)).toHaveLength(5);
    }
  });

  it('no / none / not: solo las reglas pedidas, y todas tienen frases', () => {
    const gen = createNnGen(mulberry32(1));
    for (const rule of Object.values(RULES)) {
      const items = gen(6, 'pick', new Set([rule.t]));
      expect(items).toHaveLength(6);
      expect(new Set(items.map((i) => i.lab))).toEqual(new Set([rule.t]));
    }
    expect(gen(6, 'pick', new Set(['otra']))).toEqual([]);
  });
});
