// Botones de los ejercicios de escribir. Al corregir, «Check» no se sustituye por otro botón: el
// mismo crece, se pone verde o rojo y dice el resultado; tocarlo pasa a la siguiente frase.
import type { Ref } from 'react';
import { L } from '../i18n';

export function CheckFooter({ ref, done, correct, last, onPass, onCheck, onNext }: {
  ref: Ref<HTMLButtonElement>;
  done: boolean;
  correct: boolean;
  /** Es la última frase del test */
  last: boolean;
  onPass: () => void;
  onCheck: () => void;
  onNext: () => void;
}) {
  return <>
    {/* Se queda en la pantalla, encogido, para que «Check» crezca en vez de saltar. */}
    <button type="button" className={done ? 'btn pass gone' : 'btn pass'} disabled={done} aria-hidden={done || undefined} onClick={onPass}>{L("Don't know", "No lo sé")}</button>
    <button ref={ref} type="button" className={`btn primary${done ? correct ? ' result good' : ' result bad' : ''}`} onClick={done ? onNext : onCheck}>
      {done ? <>
        <span><span aria-hidden="true">{correct ? '✓ ' : '✕ '}</span>{correct ? L('Correct', 'Correcto') : L('Incorrect', 'Incorrecto')}</span>
        <span>{last ? L('See result', 'Ver resultado') : L('Next', 'Siguiente')}<span aria-hidden="true"> →</span></span>
      </> : L('Check', 'Comprobar')}
    </button>
  </>;
}
