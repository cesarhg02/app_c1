import { describe, expect, it } from 'vitest';
import { requestPersistence, type AskedFlag, type StorageManagerLike } from './persist';

const flag = (initial: string | null = null) => {
  const f: AskedFlag & { value: string | null } = {
    value: initial,
    get: async () => f.value,
    set: async (v) => void (f.value = v),
  };
  return f;
};
const manager = (persisted: boolean, grant: boolean) => {
  const calls = { persist: 0 };
  const m: StorageManagerLike = { persisted: async () => persisted, persist: async () => (calls.persist++, grant) };
  return { m, calls };
};

describe('almacenamiento persistente', () => {
  it('sin soporte no hace nada ni apunta nada', async () => {
    const asked = flag();
    expect(await requestPersistence(undefined, asked)).toBe('unsupported');
    expect(await requestPersistence({}, asked)).toBe('unsupported');
    expect(asked.value).toBeNull();
  });

  it('la primera vez lo pide y lo apunta', async () => {
    const asked = flag();
    const { m, calls } = manager(false, true);
    expect(await requestPersistence(m, asked)).toBe('granted');
    expect(calls.persist).toBe(1);
    expect(asked.value).toBe('1');
  });

  it('si ya está concedido no lo vuelve a pedir', async () => {
    const asked = flag();
    const { m, calls } = manager(true, true);
    expect(await requestPersistence(m, asked)).toBe('already');
    expect(calls.persist).toBe(0);
  });

  it('si el navegador lo niega, no insiste en los tests siguientes', async () => {
    const asked = flag();
    const { m, calls } = manager(false, false);
    expect(await requestPersistence(m, asked)).toBe('denied');
    expect(await requestPersistence(m, asked)).toBe('skipped');
    expect(calls.persist).toBe(1);
  });

  it('un error del navegador no rompe el guardado', async () => {
    const boom: StorageManagerLike = { persist: async () => { throw new Error('no'); } };
    expect(await requestPersistence(boom, flag())).toBe('denied');
  });
});
