// Único punto de acceso a lo que se guarda en el dispositivo.
// Para cambiar a IndexedDB o a un servidor basta con cambiar esta implementación.
import { createLocalStorage, isDeletion, isHistoryChange, type Storage } from './localStorage';

export type { ImportResult, Storage } from './localStorage';
export type { Kind, TestRecord } from './types';

export const storage: Storage = createLocalStorage(() => window.localStorage);

/**
 * Avisa si los datos se borran desde otra pestaña o ventana de la app. Quien escuche debe empezar
 * de cero, o volvería a guardar lo que tenía a medias. Devuelve cómo dejar de escuchar.
 */
export const onDataDeleted = (callback: () => void): (() => void) => onOtherTab(isDeletion, callback);

/** Avisa si otra pestaña guarda o restaura tests, para volver a cargar el historial. */
export const onHistoryChanged = (callback: () => void): (() => void) => onOtherTab(isHistoryChange, callback);

function onOtherTab(matches: (event: StorageEvent) => boolean, callback: () => void): () => void {
  const listen = (event: StorageEvent) => {
    if (matches(event)) callback();
  };
  window.addEventListener('storage', listen);
  return () => window.removeEventListener('storage', listen);
}
