import { useMemo } from 'react';
import type { CSSProperties } from 'react';
import { FailList } from '../modules/collocations/FailList';
import { CAT, cardById } from '../modules/prepositions/cards';
import type { Kind, TestRecord } from '../storage/types';
import { fmtDate, fmtTime, KIND_LABEL, pct, SCOPE_LABEL } from './stats';
import { Chart } from './Chart';
import { StreakSummary } from './StreakSummary';
import { t, L } from '../i18n';
import { COL } from '../modules/collocations/config';
import { CARDS } from '../modules/prepositions/cards';
import { cardStates, collocationStates, mastered, recentAverage, share } from './progress';
import { MODULES } from '../app/modules';

/** Dominado solo existe en vocabulario; en las preposiciones suman los dos modos. */
function learnt(tests: readonly TestRecord[], kind: Kind): { done: number; total: number } | null {
  if (kind === 'select' || kind === 'write') return { done: mastered(cardStates(tests), CARDS.map((c) => c.id)), total: CARDS.length };
  if (kind !== 'cl' && kind !== 'gm') return null;
  const labels = COL[kind].collocations.map((c) => c.lab);
  return { done: mastered(collocationStates(tests, kind), labels), total: labels.length };
}

const optionLabel = (kind: Kind): string => (kind === 'select' || kind === 'write' ? `${MODULES.prep.title} · ${KIND_LABEL[kind]}` : KIND_LABEL[kind]);

const KINDS: readonly Kind[] = ['select', 'write', 'rs', 'pv', 'cl', 'gm', 'nn'];

export function History({ tests, kind, onKind, note }: { tests: readonly TestRecord[]; kind: Kind; onKind: (kind: Kind) => void; note: string }) {
  const shown = useMemo(() => tests.filter((test) => test.kind === kind), [tests, kind]);
  const points = shown.filter((test) => test.done > 0);
  const subtitle = `${L('Score in each test', 'Nota de cada test')}${points.length ? ` · ${points.length} test${points.length > 1 ? 's' : ''}${points.some((test) => test.scope === 'review') ? L(' · orange = missed-cards review', ' · naranja = repaso de fallos') : ''}` : ''}`;

  const kinds: Kind[] = kind === 'select' || kind === 'write' ? ['select', 'write'] : [kind];
  const average = recentAverage(tests, kinds);
  const vocabulary = learnt(tests, kind);

  return (
    <section id="vHist" className="view">
      <StreakSummary tests={tests} />
      <label className="pick">{t('exercise')}
        <select id="hKind" value={kind} onChange={(event) => onKind(event.target.value as Kind)}>
          {KINDS.map((value) => <option key={value} value={value}>{optionLabel(value)}</option>)}
        </select>
      </label>
      <div className="summary">
        <div><b>{average === null ? '–' : `${average}%`}</b><span>{t('lastThree')}</span></div>
        {vocabulary && <div><b>{share(vocabulary.done, vocabulary.total)}%</b><span>{t('masteredOf')} · {vocabulary.done} {t('of')} {vocabulary.total}</span></div>}
      </div>
      <div className="panel">
        <h2>{t('scores')}</h2>
        <p className="lbl" id="hSub">{subtitle}</p>
        <div className="fig"><Chart points={points} kindLabel={KIND_LABEL[kind]} /></div>
      </div>
      <div className="section">
        <h2>{L("All tests", "Todos los tests")}</h2>
        <ul className="list" id="hList">
          {shown.length ? [...shown].reverse().map((test) => {
            const mistakes = test.failed.filter((id) => cardById.has(id));
            return (
              <li key={test.id}>
                <details>
                  <summary>
                    <div><div className="when">{fmtDate(test.at)}</div><div className="meta">{SCOPE_LABEL[test.scope] ?? test.scope} · {test.ok}/{test.done}{test.complete ? '' : L(` of ${test.total} (unfinished)`, ` de ${test.total} (sin terminar)`)} · {fmtTime(test.ms)}</div></div>
                    <div className="dots">{test.cats.filter((category): category is keyof typeof CAT => category in CAT).map((category) => <i key={category} style={{ '--c': CAT[category].c } as CSSProperties} title={CAT[category].name} />)}</div>
                    <div className="pct">{pct(test)}%</div>
                  </summary>
                  <div className="weak" style={{ padding: '0 0 14px' }}>
                    {test.fails?.length ? <FailList fails={test.fails} /> : mistakes.length ? mistakes.map((id) => {
                      const card = cardById.get(id);
                      if (!card) return null;
                      return <span key={id} className="tag" style={{ '--c': CAT[card.k].c } as CSSProperties}>{card.plain}{test.wrong[id] && <em>{L("you put", "pusiste")} {test.wrong[id]}</em>}</span>;
                    }) : <span className="meta">{L("No mistakes. Perfect.", "Sin fallos. Perfecto.")}</span>}
                  </div>
                </details>
              </li>
            );
          }) : <li className="empty-s">{L(`No ${KIND_LABEL[kind]} tests yet. Each one you finish shows up here.`, `Todavía no hay tests de ${KIND_LABEL[kind]}. Cada uno que termines aparecerá aquí.`)}</li>}
        </ul>
        <p className="note" id="sync">{note}</p>
      </div>
    </section>
  );
}
