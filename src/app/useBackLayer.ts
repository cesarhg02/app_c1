import { useEffect, useRef } from 'react';
import { createBackStack, LEVEL } from './backStack';

export { LEVEL };

const stack = createBackStack(
  () => window.history,
  (task) => window.setTimeout(task, 30),
);
if (typeof window !== 'undefined') window.addEventListener('popstate', () => stack.popped());

/** Mientras active sea cierto, el «atrás» del móvil llama a onBack en vez de salir de la app. */
export function useBackLayer(level: number, onBack: () => void, active = true): void {
  const handler = useRef(onBack);
  handler.current = onBack;
  useEffect(() => {
    if (!active) return;
    return stack.add(level, () => handler.current());
  }, [level, active]);
}
