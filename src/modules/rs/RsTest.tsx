import { useEffect, useRef } from 'react';
import { TYPES } from '../../data/rs';
import { flushSync } from 'react-dom';
import { ExerciseScreen } from '../../app/ExerciseScreen';
import { markAnswer } from '../../app/markAnswer';
import { MODULES } from '../../app/modules';
import { ReportLink } from '../../app/ReportLink';
import { rsMistake } from '../../app/reportItems';
import { norm } from '../../engine/rs';
import { answered, type RsState } from './rsReducer';
import { t, L } from '../../i18n';
import { ruleName, rsType } from '../../i18n/content';

export function RsTest({ state, draft, onDraft, onCheck, onPass, onNext, onStop, onDiscard, onLater }: {
  state: RsState; draft: string; onDraft: (value: string) => void;
  onCheck: () => void; onPass: () => void; onNext: () => void; onStop: () => void; onDiscard: () => void; onLater: () => void;
}) {
  const input = useRef<HTMLTextAreaElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const item = state.items[state.i];
  useEffect(() => {
    if (!item) return;
    card.current?.animate([{ transform: 'translateY(14px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,1.2,.4,1)' });
    const timer = window.setTimeout(() => input.current?.focus({ preventScroll: true }), 40);
    return () => window.clearTimeout(timer);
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
      }
    };
    document.addEventListener('keydown', keydown);
    return () => document.removeEventListener('keydown', keydown);
  }, [item, onNext, state.done]);
  if (!item) return null;
  const total = state.items.length;
  const check = () => onCheck();
  // Dentro del toque en «Next», para que el móvil vuelva a abrir el teclado.
  const goNext = () => {
    flushSync(onNext);
    input.current?.focus({ preventScroll: true });
  };
  const marked = state.done && !state.correct && state.ans ? markAnswer(state.ans, { frame: item.frame, acc: item.acc, norm, optionalThat: item.ty === 's' }) : null;
  return <ExerciseScreen color="var(--rs)" ok={state.ok} ko={state.ko} answered={answered(state)} total={total} index={state.i} done={state.done} correct={state.correct} hasDraft={!state.done && !!draft.trim()} onStop={onStop} onDiscard={onDiscard} onLater={onLater}
    footer={state.done
      ? <button ref={next} className="btn primary" onClick={goNext}>{state.i + 1 < total ? L("Next", "Siguiente") : L("See result", "Ver resultado")}</button>
      : <><button className="btn" onClick={onPass}>{L("Don't know", "No lo sé")}</button><button className="btn primary" onClick={check}>{L("Check", "Comprobar")}</button></>}>
    <div ref={card}>
      <div className="panel rscard">
        <div className="kind"><span>{rsType(item.ty, TYPES[item.ty])[0]}</span></div>
        <div className="rsd"><span className="who">{item.who} {L("says", "dice")}</span><span lang="en">{item.d}</span></div>
      </div>
      <div className="frame" lang="en">{item.frame}{item.ty === 's' && <> <i>(that)</i></>} …</div>
      {!state.done && <textarea ref={input} className="rsin" rows={3} enterKeyHint="done" autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} lang="en" aria-label={L("Your reported sentence", "Tu frase")} placeholder={L("Type the rest of the sentence", "Escribe el resto de la frase")} value={draft} onChange={(event) => onDraft(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); check(); } }} />}
      {state.done && <div className={`fb ${state.correct ? 'ok' : 'ko'}`}>
        <div className={`verdict ${state.correct ? 'ok' : 'ko'}`}>{state.correct ? L("CORRECT", "CORRECTO") : L("INCORRECT", "INCORRECTO")}</div>
        {!state.correct && <>
          <p className="lbl">{t(marked ? 'youWrote' : 'noAnswer')}</p>
          {marked && <p className="yours" lang="en">{marked.map((word, index) => <span key={index}>{index > 0 ? ' ' : ''}{word.wrong ? <s>{word.t}</s> : word.t}</span>)}</p>}
        </>}
        <p className="lbl">{t(state.correct ? 'modelAnswer' : 'correctAnswer')}</p>
        <div className="model" lang="en">{item.frame} {item.parts.map((group, index) => <span key={index}>{index > 0 ? ' ' : ''}{group.map((run, j) => run.b ? <b key={j}>{run.t}</b> : <span key={j}>{run.t}</span>)}</span>)}</div>
        {item.also && <p className="meta">{L("Also accepted", "También vale")}: <span lang="en">{item.also}</span></p>}
        <div className="chg">{item.rules.map((rule) => <span key={rule}>{ruleName(rule)}</span>)}</div>
        <ReportLink mistake={rsMistake(MODULES.rs.title, item, state.ans)} />
      </div>}
    </div>
  </ExerciseScreen>;
}
