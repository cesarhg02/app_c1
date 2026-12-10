import { useEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import { CheckFooter } from '../../app/CheckFooter';
import { ExerciseScreen } from '../../app/ExerciseScreen';
import { MODULES } from '../../app/modules';
import { slideIn } from '../../app/motion';
import { ReportLink } from '../../app/ReportLink';
import { colMistake } from '../../app/reportItems';
import { answered, type ColState } from './colReducer';
import type { ColModule } from './config';
import { t, L } from '../../i18n';

export function ColTest({ mod, state, draft, onDraft, onCheck, onNext, onStop, onDiscard, onLater }: {
  mod: ColModule; state: ColState; draft: string; onDraft: (value: string) => void; onCheck: (answer: string | null) => void; onNext: () => void; onStop: () => void; onDiscard: () => void; onLater: () => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const item = state.items[state.i];
  useEffect(() => {
    if (!item) return;
    slideIn(card.current);
    if (state.mode !== 'type') return;
    const timer = window.setTimeout(() => input.current?.focus({ preventScroll: true }), 40);
    return () => window.clearTimeout(timer);
    // Solo al cambiar de frase: corregirla no debe repetir la animación.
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
      if (state.mode === 'pick' && !state.done && ['1', '2', '3'].includes(event.key)) {
        const verb = mod.verbs[Number(event.key) - 1];
        if (verb) onCheck(verb);
      }
    };
    document.addEventListener('keydown', keydown);
    return () => document.removeEventListener('keydown', keydown);
  }, [item, mod.verbs, onCheck, onNext, state.done, state.mode]);
  if (!item) return null;
  const sentence = () => {
    const parts = item.sent.split('{V}');
    const missed = state.done && !state.correct && state.ans;
    return <>{parts[0]}{missed && <><span className="sr">{t('srYours')} </span><s className="struck">{state.ans}</s> <span className="sr">{t('srRight')} </span></>}{state.done ? <span className="fill clfill">{item.model}</span> : <span className="gap on" />}{parts.slice(1).join('{V}')}</>;
  };
  const total = state.items.length;
  const otherForms = item.forms.filter((form) => form !== item.model);
  const checkText = () => onCheck(draft);
  const correct = state.correct;
  // Dentro del toque en «Next», para que el móvil vuelva a abrir el teclado.
  const goNext = () => {
    flushSync(onNext);
    input.current?.focus({ preventScroll: true });
  };
  const nextButton = <button ref={next} className="btn primary" onClick={goNext}>{state.i + 1 < total ? L("Next", "Siguiente") : L("See result", "Ver resultado")}</button>;
  const choices = <div className={`clpick${mod.verbs.length === 2 ? ' two' : ''}`}>{mod.verbs.map((verb) => <button className={`opt${state.done && item.verbs.includes(verb) ? ' should' : ''}${state.done && state.ans === verb ? correct ? ' good' : ' bad' : ''}`} key={verb} disabled={state.done} onClick={() => onCheck(verb)}>{verb}</button>)}</div>;
  return <ExerciseScreen color={mod.color} ok={state.ok} ko={state.ko} answered={answered(state)} total={total} index={state.i} done={state.done} correct={correct} hasDraft={state.mode === 'type' && !state.done && !!draft.trim()} onStop={onStop} onDiscard={onDiscard} onLater={onLater}
    autoNext={state.mode === 'pick' ? onNext : undefined}
    footer={state.mode === 'pick'
      ? state.done && !correct && nextButton
      : <CheckFooter ref={next} done={state.done} correct={correct} last={state.i + 1 >= total} onPass={() => onCheck(null)} onCheck={checkText} onNext={goNext} />}>
    <div ref={card}>
      <div className="panel rscard">
        <div className="kind"><span>{state.mode === 'pick' ? L('Which verb goes in the gap?', '¿Qué verbo va en el hueco?') : L(`Write the correct form of ${mod.verbList}`, `Escribe la forma correcta de ${mod.verbList}`)}</span></div>
        <div className="rsd" lang="en">“{sentence()}”</div>
      </div>
      {state.mode === 'type' && !state.done && <input ref={input} className="rsin" type="text" enterKeyHint="done" autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} lang="en" aria-label={L("The verb in the gap", "El verbo del hueco")} placeholder={L("Type only the verb in the gap", "Escribe solo el verbo del hueco")} value={draft} onChange={(event) => onDraft(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); checkText(); } }} />}
      {state.done && <div className={`fb ${correct ? 'ok' : 'ko'}`}>
        {/* Escribiendo, el resultado lo dice el propio botón de abajo. */}
        {state.mode === 'pick' && <div className={`verdict ${correct ? 'ok' : 'ko'}`}>{correct ? L("CORRECT", "CORRECTO") : L("INCORRECT", "INCORRECTO")}</div>}
        {!correct && !state.ans && <p className="yours">{t('noAnswer')}</p>}
        <div className="chg"><span style={{ borderLeft: `4px solid ${mod.vc[item.verbs[0]]}` }}>{item.lab}</span><span>{L("Form here", "Aquí")}: {item.model}</span>{otherForms.length > 0 && <span>{L("Also correct", "También vale")}: {otherForms.join(', ')}</span>}</div>
        {/* Eligiendo, un acierto pasa solo: no daría tiempo a tocarlo. */}
        {(!correct || state.mode !== 'pick') && <ReportLink mistake={colMistake(MODULES[mod.id].title, item, state.mode, state.ans)} />}
      </div>}
      {state.mode === 'pick' && choices}
    </div>
  </ExerciseScreen>;
}
