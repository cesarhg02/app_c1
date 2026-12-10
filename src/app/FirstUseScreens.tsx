// Primer uso: tres cartas (idioma, las tres pestañas y dónde se guarda el progreso). Se pueden saltar.
import { useEffect, useRef, useState } from 'react';
import { LANGS, t, type Lang, type TextKey } from '../i18n';
import { BottomBar } from './BottomBar';
import { TABS } from './TabBar';
import { LEVEL, useBackLayer } from './useBackLayer';

/** Cada idioma se llama a sí mismo. */
const LANG_NAME: Record<Lang, string> = { en: 'English', es: 'Español' };

const TITLES: TextKey[] = ['firstLangTitle', 'firstTabsTitle', 'firstSavedTitle'];

const TAB_USE = { hub: 'firstPractise', review: 'firstReview', history: 'firstProgress' } as const;

/** focusTitle: viene de la ventana del idioma, que al cerrarse deja el foco suelto; se lleva al título. */
export function FirstUse({ lang, onLang, onDone, focusTitle = false }: { lang: Lang; onLang: (lang: Lang) => void; onDone: () => void; focusTitle?: boolean }) {
  const [step, setStep] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const last = step === TITLES.length - 1;
  const previous = () => setStep((s) => Math.max(0, s - 1));
  // «Atrás» del móvil: a la carta anterior. En la primera sale de la app, como en cualquier inicio.
  useBackLayer(LEVEL.modal, previous, step > 0);
  // Al cambiar de carta, el foco va al título para que un lector de pantalla la anuncie.
  useEffect(() => {
    window.scrollTo({ top: 0 });
    if (step > 0 || focusTitle) heading.current?.focus({ preventScroll: true });
  }, [step]);

  return (
    <main className="wrap first" id="firstUse">
      <div className="firsttop">
        <p className="dots3">
          {TITLES.map((title, i) => <i key={title} className={i === step ? 'on' : undefined} aria-hidden="true" />)}
          <span className="sr">{step + 1} {t('of')} {TITLES.length}</span>
        </p>
        <button type="button" className="btn" id="firstUseSkip" onClick={onDone}>{t('skip')}</button>
      </div>
      <section className="view firstcard" key={step}>
        <h1 ref={heading} tabIndex={-1}>{t(TITLES[step])}</h1>
        {step === 0 && (
          <>
            <div className="langs" role="group" aria-label={t('language')}>
              {LANGS.map((value) => (
                <button key={value} type="button" lang={value} data-first-lang={value} aria-pressed={lang === value} onClick={() => onLang(value)}>{LANG_NAME[value]}</button>
              ))}
            </div>
            <p className="note">{t('firstLangNote')}</p>
          </>
        )}
        {step === 1 && (
          <ul className="steps">
            {TABS.map(({ tab, label, icon }) => (
              <li key={tab}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icon} /></svg>
                <span><b>{t(label)}</b><br />{t(TAB_USE[tab])}</span>
              </li>
            ))}
          </ul>
        )}
        {step === 2 && (
          <>
            <p>{t('firstSaved')}</p>
            <p>{t('firstCopy')}</p>
          </>
        )}
      </section>
      <BottomBar>
        {step > 0 && <button type="button" className="btn" id="firstUseBack" onClick={previous}>{t('back')}</button>}
        <button type="button" className="btn primary" id="firstUseNext" onClick={() => (last ? onDone() : setStep(step + 1))}>{t(last ? 'start' : 'next')}</button>
      </BottomBar>
    </main>
  );
}
