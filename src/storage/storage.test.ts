import { describe, expect, it } from 'vitest';
import { BACKUP_KEY, createLocalStorage, TESTS_KEY, type KeyValue } from './localStorage';
import type { TestRecord } from './types';

class Memory implements KeyValue {
  data = new Map<string, string>();
  failWrites = false;
  getItem(k: string) {
    return this.data.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    if (this.failWrites) throw new Error('QuotaExceededError');
    this.data.set(k, v);
  }
}

const rec = (id: string, at: number, extra: Partial<TestRecord> = {}): TestRecord => ({
  id, at, kind: 'select', scope: 'full', cats: ['v'], total: 2, done: 2, ok: 1, ko: 1, ms: 1000,
  complete: true, failed: ['v:depend [on]'], wrong: { 'v:depend [on]': 'of' }, seen: ['v:depend [on]', 'v:rely [on]'],
  ...extra,
});

const setup = (memory = new Memory()) => ({ memory, storage: createLocalStorage(() => memory) });

describe('storage', () => {
  it('empieza vacío', async () => {
    expect(await setup().storage.loadTests()).toEqual([]);
  });

  it('guarda en un sobre con versión, ordenado por fecha, y sustituye por id', async () => {
    const { storage, memory } = setup();
    expect(await storage.saveTest(rec('t2', 2))).toBe(true);
    await storage.saveTest(rec('t1', 1));
    await storage.saveTest(rec('t2', 2, { ok: 2 }));
    const tests = await storage.loadTests();
    expect(tests.map((t) => [t.id, t.ok])).toEqual([['t1', 1], ['t2', 2]]);
    expect(JSON.parse(memory.data.get(TESTS_KEY)!).v).toBe(1);
    expect(await createLocalStorage(() => memory).loadTests()).toEqual(tests);
  });

  it('conserva una copia del contenido ilegible antes de sobrescribirlo', async () => {
    const { storage, memory } = setup();
    memory.data.set(TESTS_KEY, '{roto');
    expect(await storage.loadTests()).toEqual([]);
    expect(memory.data.get(TESTS_KEY)).toBe('{roto');
    expect(await storage.saveTest(rec('t1', 1))).toBe(true);
    expect(memory.data.get(BACKUP_KEY)).toBe('{roto');
    expect((await storage.loadTests()).map((t) => t.id)).toEqual(['t1']);
  });

  it('no toca datos de una versión más nueva', async () => {
    const { storage, memory } = setup();
    const future = JSON.stringify({ v: 2, tests: [] });
    memory.data.set(TESTS_KEY, future);
    expect(await storage.saveTest(rec('t1', 1))).toBe(false);
    expect(memory.data.get(TESTS_KEY)).toBe(future);
    expect((await storage.loadTests()).map((t) => t.id)).toEqual(['t1']);
  });

  it('ignora al leer los registros inservibles pero no los borra al guardar', async () => {
    const { storage, memory } = setup();
    memory.data.set(TESTS_KEY, JSON.stringify({ v: 1, tests: [null, 7, { id: 'x' }, { id: 't0', at: 0, kind: 'select' }] }));
    const [only, ...rest] = await storage.loadTests();
    expect(rest).toEqual([]);
    expect(only).toMatchObject({ id: 't0', scope: 'full', failed: [], seen: [], wrong: {}, done: 0, complete: false });
    await storage.saveTest(rec('t1', 1));
    expect(JSON.parse(memory.data.get(TESTS_KEY)!).tests).toHaveLength(5);
  });

  it('conserva y sanea los campos de los módulos de frases', async () => {
    const { storage, memory } = setup();
    const fail = { s: 'I ____ it.', a: 'did', lab: 'do well', you: 'made' };
    const sentences = rec('t1', 1, { kind: 'cl', fails: [fail], rseen: { 'do well': 2 }, rfail: { 'do well': 1 } });
    await storage.saveTest(sentences);
    expect(await storage.loadTests()).toEqual([sentences]);

    const broken = { ...rec('t2', 2), fails: [null, 'x', { a: 3, lab: 'make sense' }], rseen: { a: 'x', b: 1 }, rfail: [1] };
    memory.data.set(TESTS_KEY, JSON.stringify({ v: 1, tests: [broken] }));
    const [loaded] = await storage.loadTests();
    expect(loaded.fails).toEqual([{ a: '', you: '', lab: 'make sense' }]);
    expect(loaded.rseen).toEqual({ b: 1 });
    expect(loaded.rfail).toEqual({});
  });

  it('no añade campos de frases a los tests de preposiciones', async () => {
    const { storage } = setup();
    await storage.saveTest(rec('t1', 1));
    const [loaded] = await storage.loadTests();
    expect(['fails', 'rseen', 'rfail'].filter((k) => k in loaded)).toEqual([]);
  });

  it('descarta fechas no finitas', async () => {
    const { storage, memory } = setup();
    memory.data.set(TESTS_KEY, '{"v":1,"tests":[{"id":"t1","at":1e999,"kind":"select"}]}');
    expect(await storage.loadTests()).toEqual([]);
  });

  it('si no se puede escribir, mantiene el test en memoria y lo guarda en el siguiente intento', async () => {
    const { storage, memory } = setup();
    memory.failWrites = true;
    expect(await storage.saveTest(rec('t1', 1))).toBe(false);
    expect((await storage.loadTests()).map((t) => t.id)).toEqual(['t1']);
    memory.failWrites = false;
    expect(await storage.saveTest(rec('t2', 2))).toBe(true);
    expect((await createLocalStorage(() => memory).loadTests()).map((t) => t.id)).toEqual(['t1', 't2']);
  });

  it('funciona aunque localStorage no esté disponible', async () => {
    const storage = createLocalStorage(() => {
      throw new Error('SecurityError');
    });
    expect(await storage.saveTest(rec('t1', 1))).toBe(false);
    expect(await storage.loadTests()).toHaveLength(1);
    expect(await storage.getPref('prep-mode')).toBeNull();
    await storage.setPref('prep-mode', 'write');
    expect(await storage.getPref('prep-mode')).toBe('write');
  });

  it('guarda preferencias', async () => {
    const { storage, memory } = setup();
    await storage.setPref('prep-mode', 'write');
    expect(await createLocalStorage(() => memory).getPref('prep-mode')).toBe('write');
  });
});
