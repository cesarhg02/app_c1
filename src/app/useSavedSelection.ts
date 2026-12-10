import { useEffect } from 'react';
import { storage } from '../storage';
import { readSelection, writeSelection } from './selection';

/** Recuerda lo marcado la última vez que se empezó a practicar un módulo y lo deja marcado al volver. */
export function useSavedSelection<K extends string>(name: string, keys: readonly K[], apply: (selection: Record<K, boolean>) => void) {
  useEffect(() => {
    void storage.getPref(name).then((value) => {
      const selection = readSelection(value, keys);
      if (selection) apply(selection);
    });
    // Solo al arrancar.
  }, [name]);

  return {
    save(selection: Record<K, boolean>) {
      void storage.setPref(name, writeSelection(selection));
    },
  };
}
