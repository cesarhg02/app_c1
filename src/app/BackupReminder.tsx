import { useState } from 'react';
import { t } from '../i18n';
import { saveBackup } from './saveBackup';

/** Aviso en Progress: solo aparece fuera de los ejercicios (Progress es una pestaña). */
export function BackupReminder({ due, onSaved }: { due: boolean; onSaved: () => void }) {
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  if (!due && !message) return null;

  const save = async () => {
    setBusy(true);
    try {
      const outcome = await saveBackup();
      if (outcome === 'cancelled') return;
      setMessage(outcome === 'downloaded' ? t('copySaved') : '');
      onSaved();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="notice" role="status">
      <span>{due ? t('backupDue') : message}</span>
      {due && <button className="btn" type="button" disabled={busy} onClick={() => void save()}>{t('saveCopy')}</button>}
    </div>
  );
}
