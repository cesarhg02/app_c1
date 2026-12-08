// Pestaña Review: lo fallado que aún no se ha recuperado, por módulo, con un botón para practicarlo.
import type { CSSProperties } from 'react';
import type { ReviewItem, ReviewPart } from '../history/review';
import { t } from '../i18n';
import { MODULES, type Part } from './modules';
import { ruleName } from '../i18n/content';

/** Máximo de elementos en una ronda de repaso. */
export const ROUND = 20;

/** «1 tarjeta por repasar», «3 tarjetas por repasar»… */
function pending(part: ReviewPart, n: number): string {
  const text = t(part === 'nn' ? 'rulesPending' : part === 'prep' ? 'cardsPending' : 'collocationsPending');
  return n === 1 ? text.replace(/^(\w+?)s /, '$1 ') : text;
}

export function Review({ queue, busy, onReview, onResume }: {
  queue: readonly { part: ReviewPart; items: ReviewItem[] }[];
  /** Módulos con un test a medias: hay que terminarlo antes de empezar un repaso */
  busy: readonly Part[];
  onReview: (part: ReviewPart, ids: string[]) => void;
  onResume: (part: Part) => void;
}) {
  return (
    <section id="vReview" className="view">
      {queue.length === 0 && <p className="empty-s">{t('nothingToReview')}</p>}
      {queue.map(({ part, items }) => (
        <div className="panel review" key={part} data-part={part} style={{ '--c': MODULES[part].color } as CSSProperties}>
          <h2>{MODULES[part].title}</h2>
          <p className="lbl">{items.length} {pending(part, items.length)}</p>
          {busy.includes(part)
            ? <button type="button" className="btn" onClick={() => onResume(part)}>{t('resumeFirst')}</button>
            : <button type="button" className="btn primary" onClick={() => onReview(part, items.map((i) => i.id))}>
                {part === 'nn' ? t('reviewRules') : `${t('tabReview')} ${Math.min(items.length, ROUND)}`}
              </button>}
          <details>
            <summary>{t('seeList')}</summary>
            <div className="weak">{items.map((item) => <span className="tag" key={item.id}>{part === 'nn' ? ruleName(item.text) : item.text}</span>)}</div>
          </details>
        </div>
      ))}
      <p className="note">{t('reviewRule')}</p>
      <p className="note">{t('reviewLater')}</p>
    </section>
  );
}
