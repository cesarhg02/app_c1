// Marco común de los ejercicios de frases: pantalla completa, avance arriba y botones fijos abajo.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { ConfirmModal } from './ConfirmModal';
import { useVisualViewport } from './useVisualViewport';
import { useAnswerVibration } from './vibration';
import { LEVEL, useBackLayer } from './useBackLayer';
import { t, L } from '../i18n';

interface Props {
  /** Color del módulo */
  color: string;
  ok: number;
  ko: number;
  answered: number;
  total: number;
  /** Índice de la frase actual */
  index: number;
  /** La frase actual ya está corregida; correct solo vale entonces */
  done: boolean;
  correct: boolean;
  /** Hay texto escrito sin corregir */
  hasDraft?: boolean;
  footer: ReactNode;
  /** En los ejercicios de elegir: al acertar, pasa solo a la siguiente */
  autoNext?: () => void;
  children: ReactNode;
  /** Guarda como sin terminar; sin ninguna respuesta, descarta */
  onStop: () => void;
  onDiscard: () => void;
  /** Sale sin cerrar el test: se retoma al volver al módulo */
  onLater: () => void;
}

/** Cuánto se ve el «CORRECT» antes de pasar. */
const AUTO_NEXT_MS = 1300;

export function ExerciseScreen({ color, ok, ko, answered, total, index, done, correct, hasDraft, footer, autoNext, children, onStop, onDiscard, onLater }: Props) {
  const [modal, setModal] = useState(false);
  const body = useRef<HTMLDivElement>(null);
  useVisualViewport();
  useAnswerVibration(done, correct);
  const close = () => (answered || hasDraft ? setModal(true) : onStop());
  useBackLayer(LEVEL.exercise, close);

  useEffect(() => {
    document.body.classList.add('testing');
    return () => document.body.classList.remove('testing');
  }, []);

  // Cada frase empieza arriba; al corregir, se enseña la corrección (espera a que se cierre el teclado).
  useEffect(() => {
    if (body.current) body.current.scrollTop = 0;
  }, [index]);
  useEffect(() => {
    if (!done) return;
    const timer = window.setTimeout(() => body.current?.querySelector('.fb')?.scrollIntoView({ block: 'nearest' }), 250);
    return () => window.clearTimeout(timer);
  }, [done]);

  // Se pausa con la ventana de salir abierta.
  const advance = useRef(autoNext);
  advance.current = autoNext;
  const auto = !!autoNext && done && correct && !modal;
  useEffect(() => {
    if (!auto) return;
    const timer = window.setTimeout(() => advance.current?.(), AUTO_NEXT_MS);
    return () => window.clearTimeout(timer);
  }, [auto, index]);

  return (
    <>
      <section className="ex" style={{ '--rs': color } as CSSProperties}>
        <div className="in">
          <div className="top">
            <button className="x" type="button" aria-label={t('close')} onClick={close}>✕</button>
            <div className="bar" aria-hidden="true"><i className="h" style={{ width: `${(ok / total) * 100}%` }} /><i className="m" style={{ width: `${(ko / total) * 100}%` }} /></div>
            <span className="count">{answered}/{total}</span>
          </div>
          <div className="exbody" ref={body}>{children}</div>
          {/* Tocar estos botones no cierra el teclado antes de tiempo */}
          <div className="exfoot" onMouseDown={(event) => event.preventDefault()}>{footer}</div>
        </div>
        <p className="sr" role="status">{done ? t(correct ? 'srCorrect' : 'srIncorrect') : ''}</p>
      </section>
      {modal && (
        <ConfirmModal
          text={L(`You've done ${answered} of ${total} sentences.`, `Llevas ${answered} de ${total} frases.`)}
          onSave={answered ? onStop : undefined}
          onDiscard={onDiscard}
          onLater={onLater}
          onBack={() => setModal(false)}
        />
      )}
    </>
  );
}
