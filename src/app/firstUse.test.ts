import { describe, expect, it } from 'vitest';
import { createLocalStorage, type KeyValue } from '../storage/localStorage';
import type { TestRecord } from '../storage/types';
import { FIRST_USE_PREF, markFirstUseDone, needsFirstUse } from './firstUse';

const device = () => {
  const data = new Map<string, string>();
  const memory: KeyValue = {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
    key: (i) => [...data.keys()][i] ?? null,
    get length() {
      return data.size;
    },
  };
  return createLocalStorage(() => memory);
};

const record: TestRecord = {
  id: 't1', at: 1, kind: 'select', scope: 'full', cats: ['v'], total: 1, done: 1, ok: 1, ko: 0, ms: 1000,
  complete: true, failed: [], wrong: {}, seen: ['v:depend [on]'],
};

describe('primer uso', () => {
  it('sale en un dispositivo sin nada', async () => {
    expect(await needsFirstUse(device())).toBe(true);
  });

  it('sigue saliendo mientras no se termine ni se salte', async () => {
    const storage = device();
    await needsFirstUse(storage);
    expect(await needsFirstUse(storage)).toBe(true);
  });

  it('no vuelve a salir al terminarlo o saltarlo', async () => {
    const storage = device();
    await markFirstUseDone(storage);
    expect(await needsFirstUse(storage)).toBe(false);
  });

  it('no sale a quien ya tiene historial', async () => {
    const storage = device();
    await storage.saveTest(record);
    expect(await needsFirstUse(storage)).toBe(false);
  });

  it('no sale tras restaurar una copia', async () => {
    const old = device();
    await old.saveTest(record);
    const fresh = device();
    await fresh.importData(await old.exportData());
    expect(await needsFirstUse(fresh)).toBe(false);
  });

  it('la marca es del dispositivo: no viaja en la copia', async () => {
    const storage = device();
    await markFirstUseDone(storage);
    expect(JSON.parse(await storage.exportData()).prefs).not.toHaveProperty(FIRST_USE_PREF);
  });

  it('sin poder guardar en el dispositivo, no insiste mientras la app siga abierta', async () => {
    const storage = createLocalStorage(() => {
      throw new Error('SecurityError');
    });
    expect(await needsFirstUse(storage)).toBe(true);
    await markFirstUseDone(storage);
    expect(await needsFirstUse(storage)).toBe(false);
  });
});
