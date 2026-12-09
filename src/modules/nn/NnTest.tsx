import { useEffect, useRef } from 'react';
import { ExerciseScreen } from '../../app/ExerciseScreen';
import { MODULES } from '../../app/modules';
import { ReportLink } from '../../app/ReportLink';
import { nnMistake } from '../../app/reportItems';
import { RULES } from '../../data/nn';
import { fit, splitGap } from '../../engine/nn';
import { answered, answerLabel, options, rightAnswers, type NnAnswer, type NnState } from './nnReducer';
import { t, L } from '../../i18n';
import { ruleName, ruleText } from '../../i18n/content';

export function NnTest({ state, onCheck, onNext, onStop, onDiscard, onLater }: {
  state: NnState; onCheck: (answer: NnAnswer) => void; onNext: () => void; onStop: () => void; onDiscard: () => void; onLater: () => void;
}) {
  const next = useRef<HTMLButtonElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const item = state.items[state.i];
  useEffect(() => {
    if (!item) return;
    card.current?.animate([{ transform: 'translateY(14px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,1.2,.4,1)' });
  }, [state.i]);
  useEffect(() => {
    if (!state.done) return;
    const timer = window.setTimeout(() => next.current?.focus({ preventScroll: true }), 30);
    return () => window.clearTimeout(timer);
  }, [state.done]);
  useEffect(() => {
    const keydown = (event: KeyboardEvent) => {
      if (document.getElementById('helpModal') || document.getElementById('modal') || !item || event.defaultPrevented) return;
      if (event.key === 'Enter' && state.done && (event.target as HTMLElement).tagName !== 'BUTTON') {
        event.preventDefault();
        onNext();
        return;
      }
      if (!state.done && ['1', '2', '3'].includes(event.key)) {
        const answer = options(state.mode, item)[Number(event.key) - 1];
        if (answer) onCheck(answer);
      }
    };
    document.addEventListener('keydown', keydown);
    return () => document.removeEventListener('keydown', keydown);
  }, [item, onCheck, onNext, state.done, state.mode]);
  if (!item) return null;
  // Lo que se guarda sigue siendo answerLabel; aquí solo se traduce lo que se ve.
  const shownAnswer = (answer: NnAnswer) => (answer === 'ok' ? L('Correct', 'Está bien') : answerLabel(answer));
  const total = state.items.length;
  const opts = options(state.mode, item);
  const wanted = rightAnswers(state.mode, item);
  // Si se acierta con otra palabra válida, es esa la que se enseña en el hueco.
  const solution = state.correct && state.ans && state.ans !== 'ok' ? state.ans : item.a;
  const rule = RULES[item.r];
  const [before, after] = splitGap(item);
  // Un diálogo ya trae sus comillas.
  const dialogue = item.s.startsWith('"');
  const shownSentence = state.done
    ? <>{before}{state.mode === 'pick' && !state.correct && state.ans && <><span className="sr">{t('srYours')} </span><s className="struck">{fit(item, answerLabel(state.ans))}</s> <span className="sr">{t('srRight')} </span></>}<span className="fill clfill">{fit(item, solution)}</span>{after}</>
    : state.mode === 'pick'
      ? <>{before}<span className="gap on" />{after}</>
      : <>{before}<span className="uw">{fit(item, item.shown || item.a)}</span>{after}</>;
  return <ExerciseScreen color="var(--nn)" ok={state.ok} ko={state.ko} answered={answered(state)} total={total} index={state.i} done={state.done} correct={state.correct} onStop={onStop} onDiscard={onDiscard} onLater={onLater}
    autoNext={onNext}
    footer={state.done && !state.correct && <button ref={next} className="btn primary" onClick={onNext}>{state.i + 1 < total ? L("Next", "Siguiente") : L("See result", "Ver resultado")}</button>}>
    <div ref={card}>
      <div className="panel rscard">
        <div className="kind"><span>{state.mode === 'pick' ? L("No, none or not?", "¿No, none o not?") : L("Correct, or change the underlined word?", "¿Está bien o hay que cambiar la palabra subrayada?")}</span></div>
        <div className="rsd" lang="en">{dialogue ? shownSentence : <>“{shownSentence}”</>}</div>
      </div>
      {state.done && <div className={`fb ${state.correct ? 'ok' : 'ko'}`}>
        <div className={`verdict ${state.correct ? 'ok' : 'ko'}`}>{state.correct ? L("CORRECT", "CORRECTO") : L("INCORRECT", "INCORRECTO")}</div>
        {!state.correct && state.mode === 'spot' && <p className="yours">{t('youChose')} <s>{state.ans && shownAnswer(state.ans)}</s></p>}
        {!state.correct && state.mode === 'spot' && <p className="yours">{item.ok ? L("The sentence was already correct.", "La frase ya estaba bien.") : <>“{fit(item, item.shown || item.a)}” {L("was wrong: it should be", "estaba mal: tiene que ser")} “{fit(item, solution)}”.</>}</p>}
        {!state.correct && <div className="claude" style={{ borderLeftColor: rule.c }}><b>{ruleName(rule.t)}.</b> {ruleText(item.r)}</div>}
        {/* Un acierto pasa solo: no daría tiempo a tocarlo. */}
        {!state.correct && <ReportLink mistake={nnMistake(MODULES.nn.title, item, state.mode, state.ans)} />}
      </div>}
      <div className="clpick">{opts.map((answer) => {
        const isSelected = state.ans === answer;
        const text = state.mode === 'spot' && answer !== 'ok' ? `→ ${answer}` : shownAnswer(answer);
        const selectedClass = state.done && isSelected ? state.correct ? ' good' : ' bad' : '';
        return <button className={`opt${state.done && wanted.includes(answer) ? ' should' : ''}${selectedClass}`} key={answer} disabled={state.done} onClick={() => onCheck(answer)}>{text}</button>;
      })}</div>
    </div>
  </ExerciseScreen>;
}
