// Ayuda general de la portada. El selector de idioma cambia solo esta ventana, no la app.
import { LANG_NAME, LANGS, L, t, withLang, type Lang } from '../i18n';
import { streakRuleText } from './streakText';

export function AppHelp({ lang, onLang }: { lang: Lang; onLang: (lang: Lang) => void }) {
  return withLang(lang, () => (
    <>
      <div className="seg" role="group" aria-label={t('language')}>
        {LANGS.map((value) => <button key={value} type="button" lang={value} data-help-lang={value} aria-pressed={lang === value} onClick={() => onLang(value)}>{LANG_NAME[value]}</button>)}
      </div>
      <p>{L(
        'Practice for the Cambridge C1 English exam, in three grammar and three vocabulary exercises. The exercises are always in English.',
        'Práctica para el examen Cambridge C1 de inglés, con tres ejercicios de gramática y tres de vocabulario. Los ejercicios son siempre en inglés.',
      )}</p>
      <h3>{t('tabPractise')}</h3>
      <p>{L(
        'Choose an exercise, set up your test and start. Each exercise has its own explanation of how it works.',
        'Elige un ejercicio, prepara tu test y empieza. Cada ejercicio tiene su propia explicación de cómo funciona.',
      )}</p>
      <p>{L(
        'If you leave one with “Finish later”, it waits at the top of this screen under “Continue”.',
        'Si dejas uno con «Terminar luego», te espera arriba en esta pantalla, en «Continuar».',
      )}</p>
      <p>{L(
        'When you finish, you can go over what you missed or start a new test of the same kind.',
        'Al terminar puedes repasar tus fallos o empezar otro test igual.',
      )}</p>
      <h3>{t('tabReview')}</h3>
      <p>{L(
        'Collects what you miss in dependent prepositions, collocations and no / none / not.',
        'Reúne lo que fallas en preposiciones dependientes, collocations y no / none / not.',
      )} {t('reviewRule')}</p>
      <h3>{t('tabProgress')}</h3>
      <p>{L(
        'Your scores and past tests. Grammar shows the average of your last 3 finished tests; vocabulary also shows how much you have mastered (3 correct answers in a row).',
        'Tus notas y tus tests anteriores. En gramática ves la media de tus 3 últimos tests terminados; en vocabulario, además, cuánto tienes dominado (3 aciertos seguidos).',
      )}</p>
      <h3>{L('Streak', 'Racha')}</h3>
      <p>{streakRuleText()}</p>
      <h3>{L('Your progress', 'Tu progreso')}</h3>
      <p>{L(
        'It is saved only on this device. You can save a backup copy in Settings.',
        'Se guarda solo en este dispositivo. En Ajustes puedes guardar una copia de seguridad.',
      )}</p>
    </>
  ));
}
