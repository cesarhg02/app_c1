// Único punto de acceso a lo que se guarda en el dispositivo.
// Para cambiar a IndexedDB o a un servidor basta con cambiar esta implementación.
import { createLocalStorage, type Storage } from './localStorage';

export type { ImportResult, Storage } from './localStorage';
export type { Kind, TestRecord } from './types';

export const storage: Storage = createLocalStorage(() => window.localStorage);
