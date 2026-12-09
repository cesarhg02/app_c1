import { describe, expect, it } from 'vitest';
import { BACKUP_KEY, createLocalStorage, isDeletion, isHistoryChange, TESTS_KEY, type KeyValue } from './localStorage';
import type { TestRecord } from './types';

class Memory implements KeyValue {
  data = new Map<string, string>();
  failWrites = false;
  get length() {
    return this.data.size;
  }
  key(i: number) {
    return [...this.data.keys()][i] ?? null;
  }
  removeItem(k: string) {
    this.data.delete(k);
  }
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

describe('copia de seguridad', () => {
  const filled = async () => {
    const { storage, memory } = setup();
    await storage.saveTest(rec('t1', 1));
    await storage.saveTest(rec('t3', 3));
    await storage.setPref('prep-mode', 'write');
    return { storage, memory, copy: await storage.exportData() };
  };

  it('restaura en un dispositivo vacío tests y preferencias', async () => {
    const { copy, storage: from } = await filled();
    const { storage } = setup();
    expect(await storage.importData(copy)).toEqual({ ok: true, added: 2 });
    expect(await storage.loadTests()).toEqual(await from.loadTests());
    expect(await storage.getPref('prep-mode')).toBe('write');
  });

  it('suma sin duplicar y sin pisar lo que ya hay', async () => {
    const { copy } = await filled();
    const { storage } = setup();
    await storage.saveTest(rec('t1', 1, { ok: 2 }));
    await storage.saveTest(rec('t2', 2));
    await storage.setPref('prep-mode', 'select');
    expect(await storage.importData(copy)).toEqual({ ok: true, added: 1 });
    expect((await storage.loadTests()).map((t) => [t.id, t.ok])).toEqual([['t1', 2], ['t2', 1], ['t3', 1]]);
    expect(await storage.getPref('prep-mode')).toBe('select');
  });

  it('una copia dañada, ajena o más nueva no toca nada', async () => {
    const { copy, memory, storage } = await filled();
    const before = new Map(memory.data);
    const damaged = JSON.parse(copy);
    damaged.tests.push({ id: 'sin fecha' });
    for (const bad of ['', 'hola', copy.slice(0, -5), '{"v":1,"tests":[]}', JSON.stringify(damaged)]) {
      expect(await storage.importData(bad)).toEqual({ ok: false, reason: 'invalid' });
    }
    expect(await storage.importData(JSON.stringify({ ...JSON.parse(copy), v: 2 }))).toEqual({ ok: false, reason: 'newer' });
    expect(memory.data).toEqual(before);
  });

  it('si no se puede escribir lo dice y no deja nada a medias', async () => {
    const { copy } = await filled();
    const { storage, memory } = setup();
    memory.failWrites = true;
    expect(await storage.importData(copy)).toEqual({ ok: false, reason: 'write' });
    expect(await storage.loadTests()).toEqual([]);
  });
});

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

describe('fecha de la última copia', () => {
  it('viaja en la copia de seguridad y no pisa la de un dispositivo que ya la tiene', async () => {
    const { storage: from } = setup();
    await from.saveTest(rec('t1', 1));
    await from.setPref('last-backup', '1000');
    const copy = await from.exportData();
    expect(JSON.parse(copy).prefs['last-backup']).toBe('1000');

    const { storage: empty } = setup();
    await empty.importData(copy);
    expect(await empty.getPref('last-backup')).toBe('1000');

    const { storage: other } = setup();
    await other.setPref('last-backup', '2000');
    await other.importData(copy);
    expect(await other.getPref('last-backup')).toBe('2000');
  });

  it('la marca de «ya se pidió almacenamiento persistente» no viaja en la copia', async () => {
    const { storage } = setup();
    await storage.saveTest(rec('t1', 1));
    await storage.setPref('persist-asked', '1');
    expect(JSON.parse(await storage.exportData()).prefs).not.toHaveProperty('persist-asked');
  });
});

describe('borrar todos los datos', () => {
  it('quita historial, copia interna y preferencias, y respeta lo que no es de la app', async () => {
    const { memory, storage } = setup();
    memory.data.set(TESTS_KEY, '{roto');
    await storage.saveTest(rec('t1', 1));
    expect(memory.data.has(BACKUP_KEY)).toBe(true);
    for (const name of ['prep-mode', 'lang', 'theme', 'last-backup', 'first-use', 'install-dismissed', 'persist-asked']) {
      await storage.setPref(name, '1');
    }
    memory.data.set('otra-app', 'se queda');
    memory.data.set('c1.otra', 'se queda');
    expect(await storage.deleteAll()).toBe(true);
    expect([...memory.data.keys()]).toEqual(['otra-app', 'c1.otra']);
    expect(await storage.loadTests()).toEqual([]);
    expect(await storage.getPref('lang')).toBeNull();
  });

  it('borra también datos de una versión más nueva, que no se pueden leer', async () => {
    const { memory, storage } = setup();
    memory.data.set(TESTS_KEY, JSON.stringify({ v: 99, tests: [] }));
    expect(await storage.deleteAll()).toBe(true);
    expect(memory.data.size).toBe(0);
  });

  it('olvida lo que no se había podido escribir: no reaparece con el siguiente guardado', async () => {
    const { memory, storage } = setup();
    memory.failWrites = true;
    await storage.saveTest(rec('t1', 1));
    await storage.setPref('lang', 'es');
    expect(await storage.deleteAll()).toBe(true);
    memory.failWrites = false;
    expect(await storage.getPref('lang')).toBeNull();
    await storage.saveTest(rec('t2', 2));
    expect((await storage.loadTests()).map((t) => t.id)).toEqual(['t2']);
  });

  it('avisa si una clave no se deja borrar, pero borra las demás', async () => {
    const { memory, storage } = setup();
    await storage.saveTest(rec('t1', 1));
    await storage.setPref('lang', 'es');
    memory.removeItem = (k) => {
      if (k === TESTS_KEY) throw new Error('bloqueado');
      memory.data.delete(k);
    };
    expect(await storage.deleteAll()).toBe(false);
    expect([...memory.data.keys()]).toEqual([TESTS_KEY]);
  });

  it('las otras pestañas reconocen el borrado y nada más', () => {
    for (const key of [TESTS_KEY, BACKUP_KEY, 'c1.pref.lang', 'c1.pref.first-use']) {
      expect(isDeletion({ key, newValue: null }), key).toBe(true);
    }
    expect(isDeletion({ key: TESTS_KEY, newValue: '{}' })).toBe(false);
    expect(isDeletion({ key: 'c1.pref.lang', newValue: 'es' })).toBe(false);
    expect(isDeletion({ key: 'otra', newValue: null })).toBe(false);
    expect(isDeletion({ key: null, newValue: null })).toBe(false);
  });

  it('distingue cuándo otra pestaña ha guardado tests', () => {
    expect(isHistoryChange({ key: TESTS_KEY, newValue: '{}' })).toBe(true);
    expect(isHistoryChange({ key: TESTS_KEY, newValue: null })).toBe(false);
    expect(isHistoryChange({ key: BACKUP_KEY, newValue: '{}' })).toBe(false);
    expect(isHistoryChange({ key: 'c1.pref.lang', newValue: 'es' })).toBe(false);
  });

  it('avisa si no hay acceso al almacén', async () => {
    const storage = createLocalStorage(() => {
      throw new Error('SecurityError');
    });
    expect(await storage.deleteAll()).toBe(false);
  });

  it('después se puede restaurar una copia hecha antes de borrar', async () => {
    const { storage } = setup();
    await storage.saveTest(rec('t1', 1));
    await storage.setPref('lang', 'es');
    const copy = await storage.exportData();
    await storage.deleteAll();
    expect(await storage.importData(copy)).toEqual({ ok: true, added: 1 });
    expect(await storage.getPref('lang')).toBe('es');
  });
});
