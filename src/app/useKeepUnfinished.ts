// Guarda el ejercicio de un módulo mientras está sin terminar y lo quita al terminarlo o descartarlo.
import { useEffect, useRef } from 'react';
import { storage } from '../storage';
import type { Part } from './modules';
import { hasProgress, type UnfinishedStates } from './unfinished';

export function useKeepUnfinished<P extends Part>(part: P, run: UnfinishedStates[P] | null, draft: string, ready: boolean): void {
  // Solo se quita lo que esta ventana ha tenido: así no borra lo que haya empezado otra.
  const kept = useRef(false);
  useEffect(() => {
    if (!ready) return;
    if (run && hasProgress(run, draft)) {
      kept.current = true;
      void storage.saveUnfinished(part, { run, draft });
    } else if (kept.current) {
      kept.current = false;
      void storage.removeUnfinished(part);
    }
  }, [ready, run, draft]);
}
