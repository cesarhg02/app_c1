// Lo que hace que una ventana se comporte como tal, común a las ventanas de confirmación.
import { useEffect, useRef, type RefObject } from 'react';
import { LEVEL, useBackLayer } from './useBackLayer';

/**
 * Recibe el foco, no lo deja salir, y Escape o el «atrás» del móvil llaman a onBack (la salida segura).
 * El foco va al panel, no a un botón, para que un Enter que se estaba tecleando no decida nada.
 */
export function useDialog(box: RefObject<HTMLElement | null>, onBack: () => void): void {
  const back = useRef(onBack);
  back.current = onBack;
  useBackLayer(LEVEL.modal, onBack);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    box.current?.focus({ preventScroll: true });
    const keydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        back.current();
        return;
      }
      if (event.key !== 'Tab' || !box.current) return;
      const buttons = [...box.current.querySelectorAll('button')];
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || active === box.current)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', keydown, true);
    return () => {
      document.removeEventListener('keydown', keydown, true);
      // Solo si nadie más ha tomado el foco: «Keep going» en Write Mode lo devuelve a la casilla.
      if (document.activeElement === document.body) previous?.focus({ preventScroll: true });
    };
  }, []);
}
