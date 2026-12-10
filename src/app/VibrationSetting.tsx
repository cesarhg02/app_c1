// Interruptor «Vibration» de Ajustes. Donde no se puede vibrar (iPhone) no sale.
import { useState } from 'react';
import { t } from '../i18n';
import { storage } from '../storage';
import { canVibrate, setVibration, VIBRATION_PREF, vibrateAnswer, vibrationOn } from './vibration';

export function VibrationSetting() {
  const [on, setOn] = useState(vibrationOn);
  if (!canVibrate()) return null;
  const toggle = () => {
    setOn(!on);
    setVibration(!on);
    void storage.setPref(VIBRATION_PREF, on ? 'off' : 'on');
    // Al encenderla, un toque para notar cómo es.
    vibrateAnswer(true);
  };
  return (
    <div className="panel section">
      <button type="button" className="switch" id="vibration" role="switch" aria-checked={on} aria-describedby="vibrationWhy" onClick={toggle}>
        <span>{t('vibration')}</span>
        <i aria-hidden="true" />
      </button>
      <p className="note" id="vibrationWhy">{t('vibrationWhy')}</p>
    </div>
  );
}
