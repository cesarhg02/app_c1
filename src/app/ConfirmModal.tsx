import { useEffect, useRef } from 'react';
import { t, L } from '../i18n';
import { LEVEL, useBackLayer } from './useBackLayer';

export function ConfirmModal({ text, onSave, onDiscard, onBack, onLater }: { text: string; onSave?: () => void; onDiscard: () => void; onBack: () => void; onLater?: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const back = useRef(onBack);
  back.current = onBack;
  useBackLayer(LEVEL.modal, onBack);
  // Se comporta como ventana: recibe el foco, no lo deja salir y Escape es «Keep going».
  // El foco va al panel, no a un botón, para que un Enter que se estaba tecleando no decida nada.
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
  return <div className="modal" id="modal" role="dialog" aria-modal="true" aria-labelledby="mTitle"><div className="panel" ref={box} tabIndex={-1}><h2 id="mTitle">{L("Leave the test?", "¿Salir del test?")}</h2><p id="mTxt" style={{ color: 'var(--mute)' }}>{text}</p><div className="row">
    {onSave && <button className="btn primary" id="mSave" onClick={onSave}>{L("Save and quit", "Guardar y salir")}</button>}{onLater && <button className="btn" id="mLater" onClick={onLater}>{t('finishLater')}</button>}<button className="btn" id="mDrop" onClick={onDiscard}>{L("Discard", "Descartar")}</button><button className="btn" id="mBack" onClick={onBack}>{L("Keep going", "Seguir")}</button>
  </div></div></div>;
}
