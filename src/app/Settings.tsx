// Ajustes: idioma, tema, vibración, copia de seguridad, instalación, textos legales y borrar los datos.
import { useRef, useState } from 'react';
import { t, type TextKey, LANGS, type Lang } from '../i18n';
import { storage, type ImportResult } from '../storage';
import { DeleteData } from './DeleteData';
import { InstallPanel } from './InstallGuide';
import type { LegalPage } from './legalTexts';
import { saveBackup } from './saveBackup';
import { THEMES, type Theme } from './theme';
import { VibrationSetting } from './VibrationSetting';

/** Cada idioma se llama a sí mismo. */
const LANG_NAME: Record<Lang, string> = { en: 'English', es: 'Español' };

const THEME_LABEL: Record<Theme, TextKey> = { system: 'themeSystem', light: 'themeLight', dark: 'themeDark' };

export function Settings({ theme, onTheme, lang, onLang, lastBackup, onBackedUp, onRestored, hasHistory, onLegal }: { theme: Theme; onTheme: (theme: Theme) => void; lang: Lang; onLang: (lang: Lang) => void; lastBackup: number | null; onBackedUp: () => void; onRestored: () => void; hasHistory: boolean; onLegal: (page: LegalPage) => void }) {
  const file = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState('');

  const save = async () => {
    const outcome = await saveBackup();
    if (outcome === 'cancelled') return setMessage('');
    setMessage(outcome === 'downloaded' ? t('copySaved') : '');
    onBackedUp();
  };

  const explain = (result: ImportResult): string => {
    if (result.ok) return `${t('restored')} ${result.added}`;
    return t(result.reason === 'newer' ? 'restoreNewer' : result.reason === 'write' ? 'restoreWrite' : 'restoreInvalid');
  };

  const restore = async (chosen: File | undefined) => {
    if (!chosen) return;
    let text: string;
    try {
      text = await chosen.text();
    } catch {
      return setMessage(t('restoreInvalid'));
    }
    const result = await storage.importData(text);
    setMessage(explain(result));
    if (result.ok) onRestored();
  };

  return (
    <section id="vSettings" className="view">
      <div className="panel">
        <h2>{t('language')}</h2>
        <div className="seg" role="group" aria-label={t('language')}>
          {LANGS.map((value) => <button key={value} type="button" lang={value} data-lang-option={value} aria-pressed={lang === value} onClick={() => {
            setMessage('');
            onLang(value);
          }}>{LANG_NAME[value]}</button>)}
        </div>
      </div>
      <div className="panel section">
        <h2>{t('theme')}</h2>
        <div className="seg" role="group" aria-label={t('theme')}>
          {THEMES.map((value) => <button key={value} type="button" data-theme-option={value} aria-pressed={theme === value} onClick={() => onTheme(value)}>{t(THEME_LABEL[value])}</button>)}
        </div>
      </div>
      <VibrationSetting />
      <div className="panel section">
        <h2>{t('backup')}</h2>
        <p className="note">{t('backupWhy')}</p>
        <p className="note" id="lastCopy">{lastBackup === null ? t('noCopyYet') : `${t('lastCopy')} ${new Date(lastBackup).toLocaleDateString(lang === 'es' ? 'es-ES' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}`}</p>
        <div className="row">
          <button type="button" className="btn primary" id="saveCopy" onClick={() => void save()}>{t('saveCopy')}</button>
          <button type="button" className="btn" id="restoreCopy" onClick={() => file.current?.click()}>{t('restoreCopy')}</button>
        </div>
        <input
          ref={file}
          id="copyFile"
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(event) => {
            void restore(event.target.files?.[0]);
            event.target.value = '';
          }}
        />
        <p className="note" role="status">{message}</p>
      </div>
      <InstallPanel hasHistory={hasHistory} />
      <div className="panel section">
        <h2>{t('legalTitle')}</h2>
        <div className="row">
          <button type="button" className="btn" id="toPrivacy" onClick={() => onLegal('privacy')}>{t('privacy')}</button>
          <button type="button" className="btn" id="toTerms" onClick={() => onLegal('terms')}>{t('terms')}</button>
        </div>
      </div>
      <DeleteData />
    </section>
  );
}
