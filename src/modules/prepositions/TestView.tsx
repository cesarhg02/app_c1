// Pantalla de test. La puntuación la decide testReducer; aquí solo hay presentación,
// animaciones, temporizadores y el manejo del teclado del móvil.
import { useEffect, useLayoutEffect, useReducer, useRef, useState, type CSSProperties } from 'react';
import { ConfirmModal } from '../../app/ConfirmModal';
import { animate } from '../../app/motion';
import { useAnswerVibration } from '../../app/vibration';
import { fitViewport, useVisualViewport } from '../../app/useVisualViewport';
import { OPTS } from '../../data/prepositions';
import { CAT, cardById, slotsOf, type Card } from './cards';
import { FullPhrase, SoftText } from './CardText';
import { currentCard, isOver, normalizeAnswer, PASS, testReducer, type TestState } from './testReducer';
import { t, L } from '../../i18n';
import { LEVEL, useBackLayer } from '../../app/useBackLayer';

interface Props {
  initial: TestState;
  /** Cada cambio de un test sin terminar, para poder guardarlo */
  onProgress: (state: TestState) => void;
  onFinish: (final: TestState, complete: boolean) => void;
  onDiscard: () => void;
  /** Sale sin cerrar el test, tal como está */
  onLater: (state: TestState) => void;
}

export function TestView({ initial, onProgress, onFinish, onDiscard, onLater }: Props) {
  const [state, dispatch] = useReducer(testReducer, initial);
  /** Estado de la tarjeta que está volando hacia un montón, o null si no hay ninguna */
  const [leaving, setLeaving] = useState<TestState | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [value, setValue] = useState('');
  const [focused, setFocused] = useState(false);
  const [box, setBox] = useState<'' | 'good' | 'bad'>('');
  const [flashOpt, setFlashOpt] = useState('');
  const [modal, setModal] = useState(false);

  const section = useRef<HTMLElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const cardEl = useRef<HTMLDivElement>(null);
  const pileH = useRef<HTMLDivElement>(null);
  const pileM = useRef<HTMLDivElement>(null);

  const write = state.kind === 'write';
  /** Lo que se ve en la mesa: la tarjeta que se va mientras vuela, o la actual */
  const view = leaving ?? state;
  const card = currentCard(view);
  const slots = card ? slotsOf(card) : [];
  const lastPick = view.picks[view.picks.length - 1];

  const done = useRef(state.done);
  done.current = view.done;
  const modalOpen = useRef(modal);
  modalOpen.current = modal;

  useVisualViewport();
  useAnswerVibration(state.done, state.ok);

  const focusInput = () => input.current?.focus({ preventScroll: true });

  useEffect(() => {
    document.body.classList.add('testing');
    return () => document.body.classList.remove('testing');
  }, []);

  // Dentro del gesto de "Start", para que el móvil abra el teclado.
  useLayoutEffect(() => {
    if (write) focusInput();
  }, [write]);

  // Reparto de cada tarjeta.
  useLayoutEffect(() => {
    const anim = animate(
      cardEl.current,
      [
        { transform: 'translate(40px,-60px) rotate(9deg) scale(.92)', opacity: 0 },
        { transform: 'translate(-4px,4px) rotate(-1.2deg) scale(1.01)', opacity: 1, offset: 0.7 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 480, easing: 'cubic-bezier(.2,.9,.3,1)' },
    );
    return () => anim?.cancel();
  }, [view.i]);

  // Volteo poco después de responder.
  useEffect(() => {
    if (!state.done) return;
    const timer = window.setTimeout(
      () => {
        setValue('');
        setFlipped(true);
        animate(
          cardEl.current,
          [{ transform: 'scale(1)' }, { transform: 'scale(1.05) translateY(-8px)' }, { transform: 'scale(1)' }],
          { duration: 560, easing: 'ease-out' },
        );
      },
      state.ok ? 120 : 220,
    );
    return () => window.clearTimeout(timer);
  }, [state.done, state.ok, state.i]);

  const advance = () => {
    if (!state.done || leaving || modal) return;
    setLeaving(state);
    setFlashOpt('');
    dispatch({ type: 'next' });
  };
  const advanceRef = useRef(advance);
  advanceRef.current = advance;

  // Avance automático; se pausa mientras el modal está abierto.
  useEffect(() => {
    if (!flipped || leaving || modal) return;
    const timer = window.setTimeout(() => advanceRef.current(), state.ok ? 750 : 1500);
    return () => window.clearTimeout(timer);
  }, [flipped, leaving, modal, state.ok]);

  // Vuelo de la tarjeta al montón; al aterrizar se reparte la siguiente.
  const finishRef = useRef(onFinish);
  finishRef.current = onFinish;
  useLayoutEffect(() => {
    if (!leaving) return;
    const el = cardEl.current;
    const pile = (leaving.ok ? pileH : pileM).current;
    const stack = pile?.querySelector('.stack');
    if (!el || !pile || !stack) return;
    const a = el.getBoundingClientRect();
    const b = stack.getBoundingClientRect();
    const tx = b.left + b.width / 2 - (a.left + a.width / 2);
    const ty = b.top + b.height / 2 - (a.top + a.height / 2);
    const scale = b.width / a.width;
    const r = (leaving.ok ? 1 : -1) * (14 + Math.random() * 10);
    const land = () => {
      pile.classList.remove('bump');
      void pile.offsetWidth;
      pile.classList.add('bump');
      setLeaving(null);
      setFlipped(false);
      setValue('');
      setBox('');
    };
    const anim = animate(
      el,
      [
        { transform: 'none' },
        { transform: `translate(${tx * 0.45}px,${ty * 0.3 - 40}px) rotate(${r * 0.6}deg) scale(.7)`, offset: 0.45 },
        { transform: `translate(${tx}px,${ty}px) rotate(${r}deg) scale(${scale})`, opacity: 0.2 },
      ],
      { duration: 520, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' },
    );
    // Con «reducir movimiento» no hay vuelo: la siguiente se reparte ya.
    if (!anim) return land();
    anim.onfinish = land;
    return () => {
      anim.onfinish = null;
      anim.cancel();
    };
  }, [leaving]);

  const progressRef = useRef(onProgress);
  progressRef.current = onProgress;
  useEffect(() => {
    if (!isOver(state)) progressRef.current(state);
  }, [state]);

  // Fin del test, cuando ha aterrizado la última tarjeta.
  const finished = useRef(false);
  useEffect(() => {
    if (leaving || !isOver(state) || finished.current) return;
    finished.current = true;
    finishRef.current(state, true);
  }, [leaving, state]);

  const submit = (raw: string) => {
    if (state.done || leaving || !card) return;
    const word = normalizeAnswer(raw);
    if (!word) return;
    const correct = slotsOf(card)[state.g].includes(word);
    dispatch({ type: 'submit', answer: raw });
    if (write) {
      setBox(correct ? 'good' : 'bad');
      // Entre dos huecos se vacía la caja; si se acaba la tarjeta, se vacía al voltear.
      if (correct && state.g + 1 < slotsOf(card).length) setValue('');
    } else if (correct && state.g + 1 < slotsOf(card).length) {
      setFlashOpt(word);
    }
  };

  useEffect(() => {
    if (!flashOpt) return;
    const timer = window.setTimeout(() => setFlashOpt(''), 380);
    return () => window.clearTimeout(timer);
  }, [flashOpt]);

  const pass = () => {
    if (state.done || leaving) return;
    setBox('bad');
    dispatch({ type: 'pass' });
  };

  // Enter o espacio para pasar cuando el foco no está en la caja de texto.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target === input.current || modalOpen.current || !done.current) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        advanceRef.current();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  // Teclado del móvil: algunos toques no deben quitar el foco; el resto lo esconden.
  useEffect(() => {
    const root = section.current;
    if (!root || !write) return;
    const keeps = (e: Event) => {
      const t = e.target as Element;
      return !!(t.closest('#pass,#fbox') || (done.current && t.closest('.card')));
    };
    const keep = (e: Event) => {
      if (keeps(e)) e.preventDefault();
    };
    const hide = (e: Event) => {
      if (!keeps(e) && !(e.target as Element).closest('#quit')) input.current?.blur();
    };
    root.addEventListener('pointerdown', hide);
    root.addEventListener('mousedown', keep);
    root.addEventListener('touchstart', keep, { passive: false });
    return () => {
      root.removeEventListener('pointerdown', hide);
      root.removeEventListener('mousedown', keep);
      root.removeEventListener('touchstart', keep);
    };
  }, [write]);

  const onFocus = () => {
    setFocused(true);
    for (const delay of [60, 300]) {
      window.setTimeout(() => {
        if (document.body.classList.contains('testing')) {
          window.scrollTo(0, 0);
          fitViewport();
        }
      }, delay);
    }
  };

  const quit = () => {
    if (isOver(state)) return;
    if (!state.i && !state.picks.length) onDiscard();
    else setModal(true);
  };
  useBackLayer(LEVEL.exercise, quit);

  const n = state.queue.length;
  const left = n - state.i;

  const optionClass = (option: string) => {
    if (view.done && view.ok) return option === lastPick ? 'opt good' : 'opt';
    if (view.done) {
      if (option === lastPick) return 'opt bad';
      return slots[view.g]?.includes(option) ? 'opt should' : 'opt';
    }
    return option === flashOpt ? 'opt good' : 'opt';
  };

  return (
    <>
      <section id="vTest" ref={section} className={write ? 'w' : undefined}>
        <input
          id="inp"
          ref={input}
          className="ghostin"
          type="text"
          inputMode="text"
          enterKeyHint="go"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-label={L("Type the preposition", "Escribe la preposición")}
          value={value}
          onChange={(e) => {
            if (view.done || leaving) return setValue('');
            setBox('');
            setValue(e.target.value);
          }}
          onKeyDown={(e) => {
            if (e.key !== 'Enter') return;
            e.preventDefault();
            if (state.done) advance();
            else submit(value);
          }}
          onFocus={onFocus}
          onBlur={() => setFocused(false)}
        />
        <div className="in">
          <div className="top">
            <button className="x" id="quit" type="button" aria-label={t('close')} onClick={quit}>
              ✕
            </button>
            <div className="bar">
              <i className="h" style={{ width: `${(state.hit.length / n) * 100}%` }} />
              <i className="m" style={{ width: `${(state.miss.length / n) * 100}%` }} />
            </div>
            <span className="count">
              {state.i}/{n}
            </span>
          </div>
          <div className="stage">
            <div className="deck">
              <div className="ghost g2" style={{ opacity: left > 2 ? 1 : 0 }} />
              <div className="ghost g1" style={{ opacity: left > 1 ? 1 : 0 }} />
              {card && (
                <CardFace
                  key={view.i}
                  ref={cardEl}
                  card={card}
                  view={view}
                  flipped={flipped}
                  typing={write && !view.done ? value.trim() : ''}
                  onTap={advance}
                />
              )}
            </div>
          </div>
          <div className="controls">
            <Pile ref={pileM} kind="missp" label={L("Wrong", "Mal")} ids={view.miss} count={state.miss.length} />
            <div>
              <div className="ask" role="status">
                {view.done ? (
                  <span className="rk" style={{ color: view.ok ? 'var(--hit)' : 'var(--miss)' }}>
                    {view.ok ? L("CORRECT", "CORRECTO") : L("INCORRECT", "INCORRECTO")}
                  </span>
                ) : slots.length > 1 ? (
                  <>
                    {L("Gap", "Hueco")} <b>{view.g + 1}</b> {L("of", "de")} {slots.length}
                  </>
                ) : write ? (
                  L("Type it and press Enter", "Escríbela y pulsa Intro")
                ) : (
                  L("Which preposition?", "¿Qué preposición?")
                )}
              </div>
              {write && (
                <div className="wbox">
                  <div
                    className={['fbox', focused && 'focus', box].filter(Boolean).join(' ')}
                    id="fbox"
                    onPointerUp={focusInput}
                  >
                    <span>{value || (!focused && <span className="ph">{L("Tap here to type", "Toca para escribir")}</span>)}</span>
                    <i className="caret" />
                  </div>
                  <button id="pass" type="button" onPointerUp={pass} onClick={(e) => e.detail === 0 && pass()}>
                    {L("Don't know", "No lo sé")}
                  </button>
                </div>
              )}
            </div>
            <Pile ref={pileH} kind="hitp" label={L("Right", "Bien")} ids={view.hit} count={state.hit.length} />
          </div>
          {!write && (
            <div className="opts">
              {OPTS.map((option) => (
                <button key={option} className={optionClass(option)} disabled={view.done} onClick={() => submit(option)}>
                  {option}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
      {modal && (
        <ConfirmModal
          text={L(`You've done ${state.i} of ${n} cards.`, `Llevas ${state.i} de ${n} tarjetas.`)}
          // Sin ninguna tarjeta pasada no hay nada que guardar como test.
          onSave={state.i ? () => onFinish(state, false) : undefined}
          onLater={() => onLater(state)}
          onDiscard={onDiscard}
          onBack={() => {
            setModal(false);
            if (write) focusInput();
          }}
        />
      )}
    </>
  );
}

interface CardFaceProps {
  ref: React.Ref<HTMLDivElement>;
  card: Card;
  view: TestState;
  flipped: boolean;
  /** Lo que se está tecleando en el hueco activo */
  typing: string;
  onTap: () => void;
}

function CardFace({ ref, card, view, flipped, typing, onTap }: CardFaceProps) {
  const cat = CAT[card.k];
  const result = view.done ? (view.ok ? 'ok' : 'ko') : '';
  const last = view.picks[view.picks.length - 1];
  const written = last && last !== PASS ? last : null;
  let slot = 0;

  const kind = (
    <div className="kind">
      <span>{cat.name}</span>
      <span>{view.i + 1}</span>
    </div>
  );

  return (
    <div
      ref={ref}
      className={flipped ? 'card flip' : 'card'}
      style={{ '--c': cat.c, '--fg': cat.fg } as CSSProperties}
      onPointerUp={onTap}
    >
      <div className="inner">
        <div className="face front">
          {kind}
          <div className="mid">
            <div className="phrase" lang="en">
              {card.segments.map((part, i) => {
                if (!('slot' in part)) return <SoftText key={i} text={part.text} />;
                const g = slot++;
                const given = view.picks[g];
                if (given && given !== PASS) {
                  return (
                    <span key={i} className="fill">
                      {given}
                    </span>
                  );
                }
                const active = g === view.g;
                if (active && typing) {
                  return (
                    <span key={i} className="gap typing">
                      {typing}
                    </span>
                  );
                }
                return <span key={i} className={active ? 'gap on' : 'gap'} />;
              })}
            </div>
            {card.hint && <div className="hint">{card.hint}</div>}
          </div>
          <div className="tap">{view.kind === 'select' ? L("Pick the preposition below", "Elige la preposición abajo") : L("Type the preposition", "Escribe la preposición")}</div>
        </div>
        <div className={`face back ${result}`}>
          {kind}
          <div className="mid">
            <div className={`verdict ${result}`}>
              {result === 'ok' && L("CORRECT", "CORRECTO")}
              {result === 'ko' && (
                <>
                  {L("INCORRECT", "INCORRECTO")}
                  <small>
                    {written ? (
                      <>
                        {view.kind === 'select' ? L("You picked", "Elegiste") : L("You wrote", "Escribiste")} <s>{written}</s>
                      </>
                    ) : (
                      t('noAnswer')
                    )}
                  </small>
                </>
              )}
            </div>
            <div className="prep">{card.prep}</div>
            <div className="full" lang="en">
              <FullPhrase card={card} />
            </div>
            {card.hint && (
              <div className="hint" style={{ color: 'var(--mute)' }}>
                {card.hint}
              </div>
            )}
          </div>
          <div className="tap" style={{ color: 'var(--mute)' }}>
            {L("Tap to continue", "Toca para seguir")}
          </div>
        </div>
      </div>
    </div>
  );
}

function Pile({ ref, kind, label, ids, count }: {
  ref: React.Ref<HTMLDivElement>;
  kind: 'hitp' | 'missp';
  label: string;
  /** Tarjetas que ya han aterrizado */
  ids: string[];
  count: number;
}) {
  const last = ids.slice(-6);
  return (
    <div className={`pile ${kind}`} ref={ref}>
      <div className="stack">
        {last.length ? (
          last.map((id, i) => (
            <div
              key={id}
              style={
                {
                  '--c': CAT[cardById.get(id)!.k].c,
                  transform: `translate(${i % 2 ? 2 : -2}px,${-i * 2}px) rotate(${((id.length * 7 + i * 13) % 11) - 5}deg)`,
                } as CSSProperties
              }
            />
          ))
        ) : (
          <div className="empty" />
        )}
      </div>
      <span className="num">{count}</span>
      <small>{label}</small>
    </div>
  );
}
