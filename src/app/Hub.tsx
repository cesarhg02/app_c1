// Portada (pestaña Practise): lo que está a medias, lo último que se hizo y los seis módulos.
import type { CSSProperties } from 'react';
import { collocationStates, cardStates, mastered, recentAverage, share } from '../history/progress';
import { t, type TextKey } from '../i18n';
import { COL } from '../modules/collocations/config';
import { CARDS } from '../modules/prepositions/cards';
import type { Kind, TestRecord } from '../storage/types';
import { MODULES, type Part } from './modules';
import { StreakLine } from './StreakLine';

export type { Part } from './modules';

/** Tarjeta grande de «Resume» o «Continue». */
export interface Shortcut {
  key: string;
  label: TextKey;
  part: Part;
  detail: string;
  onClick: () => void;
}

function vocabularyShare(tests: readonly TestRecord[], part: Part): number | null {
  if (part === 'prep') return share(mastered(cardStates(tests), CARDS.map((c) => c.id)), CARDS.length);
  if (part !== 'cl' && part !== 'gm') return null;
  const labels = COL[part].collocations.map((c) => c.lab);
  return share(mastered(collocationStates(tests, part), labels), labels.length);
}

export function Hub({ tests, shortcuts, pending, onOpen, onReview }: {
  tests: readonly TestRecord[]; shortcuts: readonly Shortcut[]; pending: number; onOpen: (part: Part) => void; onReview: () => void;
}) {
  const groups: { name: TextKey; parts: Part[] }[] = [
    { name: 'grammar', parts: ['rs', 'pv', 'nn'] },
    { name: 'vocabulary', parts: ['prep', 'cl', 'gm'] },
  ];
  return (
    <section id="vHub" className="view">
      {shortcuts.map((s) => (
        <button key={s.key} type="button" className="shortcut" style={{ '--c': MODULES[s.part].color } as CSSProperties} onClick={s.onClick}>
          <span className="k">{t(s.label)}</span>
          <b>{MODULES[s.part].title}</b>
          <span className="go">{s.detail} <span aria-hidden="true">→</span></span>
        </button>
      ))}
      <StreakLine tests={tests} />
      {pending > 0 && (
        <button type="button" className="notice" onClick={onReview}>
          <span>{pending} {t('toReview')}</span><span aria-hidden="true">→</span>
        </button>
      )}
      {groups.map((group) => (
        <div key={group.name}>
          <h2 className="group">{t(group.name)}</h2>
          <div className="parts">
            {group.parts.map((part) => {
              const kinds: Kind[] = MODULES[part].kinds;
              const done = tests.some((test) => kinds.includes(test.kind) && test.done > 0);
              const average = recentAverage(tests, kinds);
              const learnt = vocabularyShare(tests, part);
              const meter = learnt ?? average ?? 0;
              return (
                <button key={part} type="button" className="part" style={{ '--c': MODULES[part].color } as CSSProperties} onClick={() => onOpen(part)}>
                  <b>{MODULES[part].title}</b>
                  <span className="meter" aria-hidden="true"><i style={{ width: `${meter}%` }} /></span>
                  <span className="st">
                    {!done ? t('notStarted') : (
                      <>
                        {learnt !== null && <span>{learnt}% {t('mastered')}</span>}
                        {average !== null && <span>{t('average')} {average}%</span>}
                        {learnt === null && average === null && <span>{t('noFinished')}</span>}
                      </>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </section>
  );
}
