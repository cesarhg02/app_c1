import { t } from '../i18n';

/** Aviso discreto de versión nueva. Quien lo pinta decide cuándo (nunca en un ejercicio). */
export function UpdateNotice({ onUpdate }: { onUpdate: () => void }) {
  return (
    <div className="update" role="status">
      <span>{t('updateAvailable')}</span>
      <button className="btn" type="button" onClick={onUpdate}>{t('update')}</button>
    </div>
  );
}
