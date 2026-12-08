import { useEffect, useRef } from 'react';
import { storage } from '../storage';
import { readSelection, writeSelection } from './selection';

/**
 * Recuerda lo marcado la última vez que se empezó a practicar un módulo, para que «Continue»
 * repita eso y no lo que casualmente saliera en el test.
 */
export function useSavedSelection<K extends string>(name: string, keys: readonly K[], apply: (selection: Record<K, boolean>) => void) {
  const last = useRef<Record<K, boolean> | null>(null);

  useEffect(() => {
    void storage.getPref(name).then((value) => {
      const selection = readSelection(value, keys);
      if (!selection) return;
      last.current = selection;
      apply(selection);
    });
    // Solo al arrancar.
  }, [name]);

  return {
    last,
    save(selection: Record<K, boolean>) {
      last.current = { ...selection };
      void storage.setPref(name, writeSelection(selection));
    },
  };
}
