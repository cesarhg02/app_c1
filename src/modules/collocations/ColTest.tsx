import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { answered, type ColState } from './colReducer';
import type { ColModule } from './config';

export function ColTest({ mod, state, onCheck, onNext, onStop }: {
  mod: ColModule; state: ColState; onCheck: (answer: string | null) => void; onNext: () => void; onStop: () => void;
}) {
  // Al volver a un test ya corregido, el campo conserva la respuesta.
  const [text, setText] = useState(state.ans);
  const input = useRef<HTMLInputElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const item = state.items[state.i];
  useEffect(() => {
    setText(state.ans);
    if (!item) return;
    card.current?.animate([{ transform: 'translateY(14px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,1.2,.4,1)' });
    if (state.mode !== 'type') return;
    const timer = window.setTimeout(() => input.current?.focus({ preventScroll: true }), 40);
    return () => window.clearTimeout(timer);
    // Solo al cambiar de frase: corregirla no debe borrar el campo ni repetir la animación.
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
      if (state.mode === 'pick' && !state.done && ['1', '2', '3'].includes(event.key)) {
        const verb = mod.verbs[Number(event.key) - 1];
        if (verb) onCheck(verb);
      }
    };
    document.addEventListener('keydown', keydown);
    return () => document.removeEventListener('keydown', keydown);
  }, [item, mod.verbs, onCheck, onNext, state.done, state.mode]);
  const sentence = (fill: boolean) => {
    const parts = item.sent.split('{V}');
    return <>{parts[0]}{fill ? <span className="fill clfill">{item.model}</span> : <span className="gap on" />}{parts.slice(1).join('{V}')}</>;
  };
  if (!item) return null;
  const total = state.items.length;
  const otherForms = item.forms.filter((form) => form !== item.model);
  const checkText = () => onCheck(text);
  const correct = state.correct;
  return <section className="view" style={{ '--rs': mod.color } as CSSProperties}>
    <div className="top rs-top"><button className="btn" style={{ minHeight: 40, padding: '0 14px' }} onClick={onStop}>Stop</button><div className="bar"><i className="h" style={{ width: `${state.ok / total * 100}%` }} /><i className="m" style={{ width: `${state.ko / total * 100}%` }} /></div><span className="count">{answered(state)}/{total}</span></div>
    <div className="panel rscard" ref={card}>
      <div className="kind"><span>{state.mode === 'pick' ? 'Which verb goes in the gap?' : `Write the correct form of ${mod.verbList}`}</span><span>{state.i + 1}</span></div>
      <div className="rsd">“{sentence(state.done)}”</div>
      {state.mode === 'pick' && <div className={`clpick${mod.verbs.length === 2 ? ' two' : ''}`}>{mod.verbs.map((verb) => <button className={`opt${state.done && item.verbs.includes(verb) ? ' should' : ''}${state.done && state.ans === verb ? correct ? ' good' : ' bad' : ''}`} key={verb} disabled={state.done} onClick={() => onCheck(verb)}>{verb}</button>)}</div>}
      {state.mode === 'type' && <div><input ref={input} className={`rsin${state.done ? correct ? ' good' : ' bad' : ''}`} type="text" enterKeyHint="done" autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} aria-label="The verb in the gap" placeholder="Type only the verb in the gap" disabled={state.done} value={text} onChange={(event) => setText(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !state.done) { event.preventDefault(); checkText(); } }} />
        {!state.done && <div className="row" style={{ marginTop: 10 }}><button className="btn primary" onClick={checkText}>Check</button><button className="btn" onClick={() => onCheck(null)}>Don't know</button></div>}</div>}
      {state.done && <div className={`fb ${correct ? 'ok' : 'ko'}`}>
        <div className={`verdict ${correct ? 'ok' : 'ko'}`}>{correct ? 'CORRECT' : 'INCORRECT'}</div>
        {!correct && <p className="yours">{state.ans ? <>You {state.mode === 'pick' ? 'picked' : 'wrote'}: <s>{state.ans}</s></> : 'No answer given'}</p>}
        <div className="chg"><span style={{ borderLeft: `4px solid ${mod.vc[item.verbs[0]]}` }}>{item.lab}</span><span>Form here: {item.model}</span>{otherForms.length > 0 && <span>Also correct: {otherForms.join(', ')}</span>}</div>
        <div className="row" style={{ marginTop: 14 }}><button ref={next} className="btn primary" onClick={onNext}>{state.i + 1 < total ? 'Next' : 'See result'}</button></div>
      </div>}
    </div>
  </section>;
}
