// Pide al navegador que no borre lo guardado cuando falte espacio (navigator.storage.persist).
// Se pide una sola vez por dispositivo, al guardar el primer test. Chrome y Safari deciden solos;
// Firefox puede preguntar al usuario, por eso no se insiste.

export interface StorageManagerLike {
  persist?: () => Promise<boolean>;
  persisted?: () => Promise<boolean>;
}

/** Dónde se apunta que ya se pidió. No viaja en la copia de seguridad: depende de cada dispositivo. */
export interface AskedFlag {
  get: () => Promise<string | null>;
  set: (value: string) => Promise<void>;
}

export type PersistOutcome = 'unsupported' | 'skipped' | 'already' | 'granted' | 'denied';

export const PERSIST_PREF = 'persist-asked';

export async function requestPersistence(manager: StorageManagerLike | undefined, asked: AskedFlag): Promise<PersistOutcome> {
  if (typeof manager?.persist !== 'function') return 'unsupported';
  try {
    if ((await asked.get()) !== null) return 'skipped';
    await asked.set('1');
    if (typeof manager.persisted === 'function' && (await manager.persisted())) return 'already';
    return (await manager.persist()) ? 'granted' : 'denied';
  } catch {
    return 'denied';
  }
}
