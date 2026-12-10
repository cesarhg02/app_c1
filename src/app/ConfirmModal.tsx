import { useRef } from 'react';
import { t, L } from '../i18n';
import { useDialog } from './useDialog';

export function ConfirmModal({ text, onSave, onDiscard, onBack, onLater }: { text: string; onSave?: () => void; onDiscard: () => void; onBack: () => void; onLater?: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  // Escape es «Keep going».
  useDialog(box, onBack);
  return <div className="modal" id="modal" role="dialog" aria-modal="true" aria-labelledby="mTitle"><div className="panel" ref={box} tabIndex={-1}><h2 id="mTitle">{L("Leave the test?", "¿Salir del test?")}</h2><p id="mTxt" style={{ color: 'var(--mute)' }}>{text}</p><div className="row">
    {onSave && <button className="btn primary" id="mSave" onClick={onSave}>{L("Save and quit", "Guardar y salir")}</button>}{onLater && <button className="btn" id="mLater" onClick={onLater}>{t('finishLater')}</button>}<button className="btn" id="mDrop" onClick={onDiscard}>{L("Discard", "Descartar")}</button><button className="btn" id="mBack" onClick={onBack}>{L("Keep going", "Seguir")}</button>
  </div></div></div>;
}
