import { useEffect, useRef, type CSSProperties } from 'react';
import { TYPES } from '../../data/pv';
import { answered, type PvState } from './pvReducer';

export function PvTest({ state, draft, onDraft, onCheck, onPass, onNext, onStop }: {
  state: PvState; draft: string; onDraft: (value: string) => void;
  onCheck: () => void; onPass: () => void; onNext: () => void; onStop: () => void;
}) {
  const input = useRef<HTMLInputElement>(null);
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
      if (document.getElementById('helpModal') || !item || event.defaultPrevented) return;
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
  return <section className="view" style={{ '--rs': 'var(--pv)' } as CSSProperties}>
    <div className="top rs-top"><button className="btn" style={{ minHeight: 40, padding: '0 14px' }} onClick={onStop}>Stop</button><div className="bar"><i className="h" style={{ width: `${state.ok / total * 100}%` }} /><i className="m" style={{ width: `${state.ko / total * 100}%` }} /></div><span className="count">{answered(state)}/{total}</span></div>
    <div className="panel rscard" ref={card}>
      <div className="kind"><span>{TYPES[item.ty][0]}</span><span>{state.i + 1}</span></div>
      <div className="rsd"><span className="who">{item.lab}</span>{item.d}</div>
      <div className="frame">{item.frame} …</div>
      <input ref={input} className={`rsin${state.done ? state.correct ? ' good' : ' bad' : ''}`} type="text" enterKeyHint="done" autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} aria-label="Your passive sentence" placeholder="Type the rest of the sentence" disabled={state.done} value={draft} onChange={(event) => onDraft(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !state.done) { event.preventDefault(); check(); } }} />
      {!state.done && <div className="row" style={{ marginTop: 10 }}><button className="btn primary" onClick={check}>Check</button><button className="btn" onClick={onPass}>Don't know</button></div>}
      {state.done && <div className={`fb ${state.correct ? 'ok' : 'ko'}`}>
        <div className={`verdict ${state.correct ? 'ok' : 'ko'}`}>{state.correct ? 'CORRECT' : 'INCORRECT'}</div>
        {state.warn && <p className="claude"><b>Careful with the agent.</b> “by {state.warn}” adds no information. The grammar is right, but in the exam you would leave it out.</p>}
        {!state.correct && <p className="yours">{state.ans ? <>You wrote: <s>{state.ans}</s></> : 'No answer given'}</p>}
        <p className="lbl">{state.correct ? 'Model answer' : 'Correct answer'}</p>
        <div className="model">{item.frame} {item.parts.map((part, index) => <span key={`${index}-${part.t}`}>{index > 0 ? ' ' : ''}{part.b ? <b>{part.t}</b> : part.t}</span>)}</div>
        {item.also && <p className="meta">Also accepted: {item.also}</p>}
        <div className="chg">{item.rules.map((rule) => <span key={rule}>{rule}</span>)}</div>
        <div className="row" style={{ marginTop: 14 }}><button ref={next} className="btn primary" onClick={onNext}>{state.i + 1 < total ? 'Next' : 'See result'}</button></div>
      </div>}
    </div>
  </section>;
}
