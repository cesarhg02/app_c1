// Guía de instalación: la tarjeta de la portada (se puede cerrar) y el apartado fijo de Ajustes.
import { useCallback, useState } from 'react';
import { t, type TextKey } from '../i18n';
import { HelpModal } from './HelpModal';
import { showInstallCard } from './install';
import { useInstall } from './useInstall';

// Dibujos de los botones: compartir, añadir y confirmar.
const SHARE = 'M12 15V3M8 7l4-4 4 4M8 10H5v11h14V10h-3';
const ADD = { text: 'installIosAdd', icon: 'M4 4h16v16H4zM12 8v8M8 12h8' } as const;
const DONE = { text: 'installIosDone', icon: 'M5 13l4 4L19 7' } as const;
const STEPS: Record<'ios-safari' | 'ios-browser', { text: TextKey; icon: string }[]> = {
  'ios-safari': [{ text: 'installIosShare', icon: SHARE }, ADD, DONE],
  // Chrome, Edge y Firefox de iOS: el mismo «Compartir», pero en otro sitio.
  'ios-browser': [{ text: 'installBrowserShare', icon: SHARE }, ADD, DONE],
};

/** Pasos para iPhone y iPad, con el aviso de la copia si ya hay progreso que se quedaría fuera. */
function IosSteps({ way, hasHistory }: { way: 'ios-safari' | 'ios-browser'; hasHistory: boolean }) {
  return (
    <>
      <ol className="steps">
        {STEPS[way].map((step) => (
          <li key={step.text}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={step.icon} /></svg>
            <span>{t(step.text)}</span>
          </li>
        ))}
      </ol>
      {hasHistory && <p className="note">{t('installCopyFirst')}</p>}
    </>
  );
}

export function InstallCard({ dismissedAt, hasHistory, onDismiss }: { dismissedAt: number | null; hasHistory: boolean; onDismiss: () => void }) {
  const { way, install } = useInstall();
  const [steps, setSteps] = useState(false);
  const closeSteps = useCallback(() => setSteps(false), []);
  if (!showInstallCard(way, dismissedAt, Date.now())) return null;

  const run = async () => {
    // Decir que no en la ventana del navegador es lo mismo que cerrar la tarjeta.
    if ((await install()) === 'dismissed') onDismiss();
  };

  return (
    <>
      <aside className="install" id="installCard" aria-labelledby="installTitle">
        <button type="button" className="x" id="installClose" aria-label={t('close')} onClick={onDismiss}>×</button>
        <h2 id="installTitle">{t('installTitle')}</h2>
        {way === 'prompt' && <p>{t('installWhy')}</p>}
        {way === 'ios-safari' && <p><b>{t('installShort')}</b> {t('installWhyIos')}</p>}
        {way === 'ios-browser' && <p><b>{t('installShort')}</b> {t('installWhy')}</p>}
        {way === 'ios-other' && <p><b>{t('installOpenSafari')}</b> {t('installWhyIos')}</p>}
        {way !== 'prompt' && hasHistory && <p>{t('installCopyFirst')}</p>}
        {way === 'prompt' && <button type="button" className="btn primary" id="installNow" onClick={() => void run()}>{t('installButton')}</button>}
        {(way === 'ios-safari' || way === 'ios-browser') && <button type="button" className="btn primary" id="installSteps" onClick={() => setSteps(true)}>{t('installHow')}</button>}
      </aside>
      {steps && (way === 'ios-safari' || way === 'ios-browser') && (
        <HelpModal heading={t('installTitle')} onClose={closeSteps}>
          <p>{t(way === 'ios-safari' ? 'installWhyIos' : 'installWhy')}</p>
          <IosSteps way={way} hasHistory={hasHistory} />
        </HelpModal>
      )}
    </>
  );
}

export function InstallPanel({ hasHistory }: { hasHistory: boolean }) {
  const { way, install } = useInstall();
  return (
    <div className="panel section" id="installPanel">
      <h2>{t('installTitle')}</h2>
      {way === 'installed' && <p className="note">{t('installedHere')}</p>}
      {way === 'just-installed' && <p className="note" role="status">{t('installedNow')}</p>}
      {way === 'manual' && <p className="note">{t('installManual')}</p>}
      {way === 'prompt' && (
        <>
          <p className="note">{t('installWhy')}</p>
          <div className="row"><button type="button" className="btn primary" id="installFromSettings" onClick={() => void install()}>{t('installButton')}</button></div>
        </>
      )}
      {way === 'ios-safari' && (
        <>
          <p className="note">{t('installWhyIos')}</p>
          <IosSteps way={way} hasHistory={hasHistory} />
        </>
      )}
      {way === 'ios-browser' && (
        <>
          <p className="note">{t('installWhy')}</p>
          <IosSteps way={way} hasHistory={hasHistory} />
        </>
      )}
      {way === 'ios-other' && (
        <>
          <p className="note">{t('installOpenSafari')} {t('installWhyIos')}</p>
          {hasHistory && <p className="note">{t('installCopyFirst')}</p>}
        </>
      )}
    </div>
  );
}
