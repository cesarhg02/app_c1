import { describe, expect, it } from 'vitest';
import { nnGen } from '../engine/nn';
import { pvGen } from '../engine/pv';
import { rsGen } from '../engine/rs';
import { COL } from '../modules/collocations/config';
import { colReducer, startCol } from '../modules/collocations/colReducer';
import { nnReducer, options, startNn } from '../modules/nn/nnReducer';
import { startTest, testReducer } from '../modules/prepositions/testReducer';
import { CARDS } from '../modules/prepositions/cards';
import { pvReducer, startPv } from '../modules/pv/pvReducer';
import { rsReducer, startRs } from '../modules/rs/rsReducer';
import { createLocalStorage, isDeletion, UNFINISHED_PREFIX, type KeyValue } from '../storage/localStorage';
import type { TestRecord } from '../storage/types';
import type { Part } from './modules';
import { hasProgress, loadUnfinished, readUnfinished, type UnfinishedStates } from './unfinished';

function memory() {
  const data = new Map<string, string>();
  const backend: KeyValue = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
    get length() { return data.size; },
    key: (index) => [...data.keys()][index] ?? null,
  };
  return { data, storage: createLocalStorage(() => backend) };
}

const verbs = (id: 'cl' | 'gm') => Object.fromEntries(COL[id].verbs.map((v) => [v, true]));
const col = (id: 'cl' | 'gm') => colReducer(startCol(id, 'type', COL[id].gen(10, verbs(id)), `${id}type`, 1000), { type: 'check', answer: 'zzz' });
const nn = (mode: 'pick' | 'spot') => {
  const state = startNn(mode, nnGen(10, mode), `nn${mode}`, 1000);
  return nnReducer(state, { type: 'check', answer: options(mode, state.items[0])[0] });
};

/** Un ejercicio de cada módulo con una respuesta dada, como queda al cerrarse la app. */
const samples = (): { [P in Part]: UnfinishedStates[P] } => ({
  prep: testReducer(startTest(CARDS.slice(0, 10).map((c) => c.id), 'sample', 'write', 1000), { type: 'submit', answer: 'zzz' }),
  cl: col('cl'),
  gm: col('gm'),
  nn: nn('spot'),
  pv: pvReducer(startPv(pvGen(10, ['b', 'i', 'c']), 'pvset', 1000), { type: 'check', answer: 'zzz' }),
  rs: rsReducer(startRs(rsGen(10, ['s', 'q', 'c']), 'rsset', 1000), { type: 'check', answer: 'zzz' }),
});
const PARTS: Part[] = ['prep', 'cl', 'gm', 'nn', 'pv', 'rs'];

describe('ejercicios a medias', () => {
  it('se recuperan tal como estaban en los seis módulos', async () => {
    const { storage } = memory();
    const all = samples();
    for (const part of PARTS) expect(await storage.saveUnfinished(part, { run: all[part], draft: 'half' })).toBe(true);
    const found = await loadUnfinished(storage, []);
    for (const part of PARTS) expect(found[part], part).toEqual({ run: JSON.parse(JSON.stringify(all[part])), draft: 'half' });
  });

  it('admite frases generadas de todo tipo y también las ya falladas', () => {
    for (let n = 0; n < 40; n++) {
      const all = samples();
      for (const part of PARTS) {
        const data = JSON.parse(JSON.stringify({ run: all[part], draft: '' }));
        expect(readUnfinished(part, data, []), part).not.toBeNull();
      }
      const spot = JSON.parse(JSON.stringify({ run: nn('pick'), draft: '' }));
      expect(readUnfinished('nn', spot, [])).not.toBeNull();
    }
  });

  it('descarta lo dañado, lo terminado y lo de otro módulo', () => {
    const all = samples();
    for (const part of PARTS) {
      const run = all[part];
      const total = 'items' in run ? run.items.length : run.queue.length;
      expect(readUnfinished(part, null, []), part).toBeNull();
      expect(readUnfinished(part, { run: {}, draft: '' }, []), part).toBeNull();
      expect(readUnfinished(part, { run: { ...run, i: total }, draft: '' }, []), part).toBeNull();
      expect(readUnfinished(part, { run: { ...run, i: -1 }, draft: '' }, []), part).toBeNull();
      expect(readUnfinished(part, { run }, []), part).toBeNull();
    }
    expect(readUnfinished('cl', { run: all.gm, draft: '' }, [])).toBeNull();
    expect(readUnfinished('prep', { run: { ...all.prep, queue: ['no-existe'] }, draft: '' }, [])).toBeNull();
    expect(readUnfinished('pv', { run: { ...all.pv, items: [{ d: 'x' }] }, draft: '' }, [])).toBeNull();
    for (const part of ['pv', 'rs'] as const) {
      const run = all[part];
      expect(readUnfinished(part, { run: { ...run, items: [{ ...run.items[0], ty: 'x' }] }, draft: '' }, []), part).toBeNull();
    }
    expect(readUnfinished('nn', { run: { ...all.nn, items: [{ ...all.nn.items[0], r: 'x' }] }, draft: '' }, [])).toBeNull();
  });

  it('el que ya está en el historial no vuelve, y se quita del dispositivo', async () => {
    const { data, storage } = memory();
    await storage.saveUnfinished('nn', { run: samples().nn, draft: '' });
    expect(await loadUnfinished(storage, [{ id: 't1000' } as TestRecord])).toEqual({});
    expect(data.size).toBe(0);
  });

  it('solo cuenta como a medias si hay algo respondido o escrito', () => {
    const fresh = startNn('pick', nnGen(10, 'pick'), 'nnpick', 1000);
    expect(hasProgress(fresh, '')).toBe(false);
    expect(hasProgress(fresh, '  ')).toBe(false);
    expect(hasProgress(fresh, 'a')).toBe(true);
    expect(hasProgress(samples().nn, '')).toBe(true);
    const cards = startTest([CARDS[0].id], 'sample', 'select', 1000);
    expect(hasProgress(cards, '')).toBe(false);
    expect(hasProgress(samples().prep, '')).toBe(true);
  });

  it('no viaja en la copia, «Delete all my data» lo borra y quitarlo no se confunde con un borrado', async () => {
    const { data, storage } = memory();
    await storage.saveUnfinished('nn', { run: samples().nn, draft: '' });
    expect(await storage.exportData()).not.toContain('items');
    expect(isDeletion({ key: UNFINISHED_PREFIX + 'nn', newValue: null })).toBe(false);
    await storage.deleteAll();
    expect(data.size).toBe(0);
  });

  it('un formato de otra versión o ilegible se ignora', async () => {
    const { data, storage } = memory();
    data.set(UNFINISHED_PREFIX + 'nn', JSON.stringify({ v: 99, data: {} }));
    expect(await storage.loadUnfinished('nn')).toBeNull();
    data.set(UNFINISHED_PREFIX + 'nn', '{roto');
    expect(await storage.loadUnfinished('nn')).toBeNull();
  });
});
