// «Delete all my data» de Ajustes: pregunta, borra a través de src/storage y recarga la app,
// para que no quede en pantalla ni en memoria nada de lo borrado.
import { useRef, useState } from 'react';
import { t } from '../i18n';
import { storage } from '../storage';
import { useDialog } from './useDialog';

export function DeleteData() {
  const [asking, setAsking] = useState(false);
  const [failed, setFailed] = useState(false);

  const erase = async () => {
    setAsking(false);
    if (await storage.deleteAll()) window.location.reload();
    else setFailed(true);
  };

  return (
    <div className="panel section">
      <h2>{t('deleteTitle')}</h2>
      <p className="note">{t('deleteWhy')}</p>
      <div className="row">
        <button type="button" className="btn danger" id="deleteData" onClick={() => {
          setFailed(false);
          setAsking(true);
        }}>{t('deleteAll')}</button>
      </div>
      <p className="note" role="status">{failed ? t('deleteFailed') : ''}</p>
      {asking && <DeleteModal onDelete={() => void erase()} onBack={() => setAsking(false)} />}
    </div>
  );
}

function DeleteModal({ onDelete, onBack }: { onDelete: () => void; onBack: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  useDialog(box, onBack);
  return (
    <div className="modal" id="deleteModal" role="dialog" aria-modal="true" aria-labelledby="deleteAsk">
      <div className="panel" ref={box} tabIndex={-1}>
        <h2 id="deleteAsk">{t('deleteAsk')}</h2>
        <p style={{ color: 'var(--mute)' }}>{t('deleteWarn')}</p>
        <div className="row">
          <button type="button" className="btn primary" id="deleteCancel" onClick={onBack}>{t('cancel')}</button>
          <button type="button" className="btn danger" id="deleteConfirm" onClick={onDelete}>{t('deleteConfirm')}</button>
        </div>
      </div>
    </div>
  );
}
