import { useEffect, useRef, type CSSProperties } from 'react';
import { RULES } from '../../data/nn';
import { fit, splitGap } from '../../engine/nn';
import { answered, answerLabel, options, rightAnswers, type NnAnswer, type NnState } from './nnReducer';

export function NnTest({ state, onCheck, onNext, onStop }: {
  state: NnState; onCheck: (answer: NnAnswer) => void; onNext: () => void; onStop: () => void;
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
      if (document.getElementById('helpModal') || !item || event.defaultPrevented) return;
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
    ? <>{before}<span className="fill clfill">{fit(item, solution)}</span>{after}</>
    : state.mode === 'pick'
      ? <>{before}<span className="gap on" />{after}</>
      : <>{before}<span className="uw">{fit(item, item.shown || item.a)}</span>{after}</>;
  return <section className="view" style={{ '--rs': 'var(--nn)' } as CSSProperties}>
    <div className="top rs-top"><button className="btn" style={{ minHeight: 40, padding: '0 14px' }} onClick={onStop}>Stop</button><div className="bar"><i className="h" style={{ width: `${state.ok / total * 100}%` }} /><i className="m" style={{ width: `${state.ko / total * 100}%` }} /></div><span className="count">{answered(state)}/{total}</span></div>
    <div className="panel rscard" ref={card}>
      <div className="kind"><span>{state.mode === 'pick' ? 'No, none or not?' : 'Correct, or change the underlined word?'}</span><span>{state.i + 1}</span></div>
      <div className="rsd">{dialogue ? shownSentence : <>“{shownSentence}”</>}</div>
      <div className="clpick">{opts.map((answer) => {
        const isSelected = state.ans === answer;
        const text = state.mode === 'spot' && answer !== 'ok' ? `→ ${answer}` : answerLabel(answer);
        const selectedClass = state.done && isSelected ? state.correct ? ' good' : ' bad' : '';
        return <button className={`opt${state.done && wanted.includes(answer) ? ' should' : ''}${selectedClass}`} key={answer} disabled={state.done} onClick={() => onCheck(answer)}>{text}</button>;
      })}</div>
      {state.done && <div className={`fb ${state.correct ? 'ok' : 'ko'}`}>
        <div className={`verdict ${state.correct ? 'ok' : 'ko'}`}>{state.correct ? 'CORRECT' : 'INCORRECT'}</div>
        {!state.correct && <p className="yours">You chose: <s>{state.ans && answerLabel(state.ans)}</s></p>}
        {state.mode === 'spot' && <p className="yours">{item.ok ? 'The sentence was already correct.' : <>“{fit(item, item.shown || item.a)}” was wrong: it should be “{fit(item, solution)}”.</>}</p>}
        <div className="claude" style={{ borderLeftColor: rule.c }}><b>{rule.t}.</b> {rule.d}</div>
        <div className="row" style={{ marginTop: 14 }}><button ref={next} className="btn primary" onClick={onNext}>{state.i + 1 < total ? 'Next' : 'See result'}</button></div>
      </div>}
    </div>
  </section>;
}
