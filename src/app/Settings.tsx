// Ajustes: tema y copia de seguridad.
import { useRef, useState } from 'react';
import { t, type TextKey, LANGS, type Lang } from '../i18n';
import { storage, type ImportResult } from '../storage';
import { THEMES, type Theme } from './theme';

/** En iPhone y iPad, una app instalada puede no guardar descargas: se usa el menú «Compartir». */
const isApple = (): boolean => /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

/** Cada idioma se llama a sí mismo. */
const LANG_NAME: Record<Lang, string> = { en: 'English', es: 'Español' };

const THEME_LABEL: Record<Theme, TextKey> = { system: 'themeSystem', light: 'themeLight', dark: 'themeDark' };

export function Settings({ theme, onTheme, lang, onLang, onRestored }: { theme: Theme; onTheme: (theme: Theme) => void; lang: Lang; onLang: (lang: Lang) => void; onRestored: () => void }) {
  const file = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState('');

  const save = async () => {
    const name = `c1-practice-${new Date().toLocaleDateString('sv-SE')}.json`;
    const content = await storage.exportData();
    if (isApple()) {
      const files = [new File([content], name, { type: 'application/json' })];
      if (navigator.canShare?.({ files })) {
        try {
          await navigator.share({ files });
          return setMessage('');
        } catch (error) {
          // Cerrar el menú no es un fallo; con cualquier otro error se intenta la descarga.
          if ((error as Error).name === 'AbortError') return setMessage('');
        }
      }
    }
    const url = URL.createObjectURL(new Blob([content], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
    // Algunos navegadores empiezan la descarga después del clic.
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    setMessage(t('copySaved'));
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
      <div className="panel section">
        <h2>{t('backup')}</h2>
        <p className="note">{t('backupWhy')}</p>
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
    </section>
  );
}
