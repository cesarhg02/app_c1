// El «atrás» del móvil. Cada capa abierta (pantalla, ejercicio, ventana) ocupa una entrada del
// historial del navegador; al retroceder se avisa a la capa de más arriba, que decide qué cerrar.

export interface BackHistory {
  readonly state: unknown;
  pushState(data: unknown, unused: string): void;
  go(delta: number): void;
}

/** Manda el nivel más alto, no el orden de registro (React monta antes los hijos que los padres). */
export const LEVEL = { screen: 1, sub: 2, exercise: 3, modal: 4 } as const;

const depthOf = (state: unknown): number => {
  const d = (state as { depth?: unknown } | null)?.depth;
  return typeof d === 'number' ? d : 0;
};

export function createBackStack(history: () => BackHistory, later: (task: () => void) => void) {
  const layers: { level: number; onBack: () => void }[] = [];
  /** Hay un go() nuestro en marcha: su popstate no es un «atrás» del usuario. */
  let busy = false;
  let queued = false;

  const sync = () => {
    queued = false;
    if (busy) return;
    const at = depthOf(history().state);
    for (let depth = at + 1; depth <= layers.length; depth++) history().pushState({ depth }, '');
    if (layers.length < at) {
      busy = true;
      history().go(layers.length - at);
    }
  };

  // Se agrupan los cambios de una misma actualización de pantalla antes de tocar el historial.
  const schedule = () => {
    if (queued) return;
    queued = true;
    later(sync);
  };

  // Al arrancar se retiran las entradas que dejara una carga anterior (al recargar dentro de una pantalla).
  schedule();

  return {
    add(level: number, onBack: () => void): () => void {
      const layer = { level, onBack };
      layers.push(layer);
      schedule();
      return () => {
        const i = layers.indexOf(layer);
        if (i >= 0) layers.splice(i, 1);
        schedule();
      };
    },
    popped(): void {
      if (busy) busy = false;
      else layers.reduce<(typeof layers)[number] | null>((top, l) => (!top || l.level >= top.level ? l : top), null)?.onBack();
      // Si la capa sigue abierta (por ejemplo, ha preguntado antes de salir), se repone su entrada.
      schedule();
    },
  };
}
