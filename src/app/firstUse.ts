// Cuándo salen las pantallas de primer uso: la primera vez que se abre la app sin historial.
import type { Storage } from '../storage/localStorage';

/** Preferencia que se pone al terminar o saltar. Es de cada dispositivo: no viaja en la copia. */
export const FIRST_USE_PREF = 'first-use';

/** Quien ya tiene tests (de antes o restaurados de una copia) no las ve. */
export async function needsFirstUse(storage: Pick<Storage, 'getPref' | 'loadTests'>): Promise<boolean> {
  if ((await storage.getPref(FIRST_USE_PREF)) !== null) return false;
  return (await storage.loadTests()).length === 0;
}

export const markFirstUseDone = (storage: Pick<Storage, 'setPref'>): Promise<void> => storage.setPref(FIRST_USE_PREF, '1');
