import { useMemo, type CSSProperties } from 'react';
import { SC, IV, JOB, OW } from '../../engine/pv';
import { weakestLabels } from '../../history/stats';
import type { TestRecord } from '../../storage/types';
import { RV, TYPES, type PvType } from '../../data/pv';
import { BottomBar } from '../../app/BottomBar';
import { t, L } from '../../i18n';
import { ruleName, pvType } from '../../i18n/content';

export function PvHome({ types, size, tests, onType, onSize, onStart, onHelp }: {
  types: Record<PvType, boolean>; size: number; tests: readonly TestRecord[];
  onType: (type: PvType) => void; onSize: (size: number) => void; onStart: () => void; onHelp: () => void;
}) {
  const weak = useMemo(() => weakestLabels(tests, 'pv', 10), [tests]);
  const selected = Object.values(types).some(Boolean);
  return <section className="view" style={{ '--rs': 'var(--pv)' } as CSSProperties}>
    <div className="panel">
      <div className="helprow"><button className="hbtn helpbtn" type="button" onClick={onHelp}><i aria-hidden="true">?</i>{L("How it works", "Cómo funciona")}</button></div>
      <p className="lbl">{L("Exercise types", "Tipos de ejercicio")}</p>
      <div className="chips">{(Object.entries(TYPES) as [PvType, [string, string]][]).map(([type, english]) => { const [name, description] = pvType(type, english); return <button className="chip" style={{ '--c': 'var(--rs)', '--fg': '#fff' } as CSSProperties} aria-pressed={types[type]} key={type} onClick={() => onType(type)}><b>{name}</b><span>{description}</span></button>; })}</div>
      <p className="lbl">{L("How many sentences", "Cuántas frases")}</p>
      <div className="sizes">{[10, 20, 30].map((n) => <button key={n} aria-pressed={size === n} onClick={() => onSize(n)}>{n}</button>)}</div>
      <details className="about"><summary>{t('about')}</summary><p className="note">{L(`Each active sentence is built at random from ${SC.length} verbs with their own objects and agents, 12 tenses and modals and time phrases, plus ${IV.length} rumours with ${RV.length} reporting verbs (say, believe, think, report, expect) and ${JOB.length} jobs for have something done, with ${OW.length} different owners. Rewrite it starting with the words given. Leave out the agent when it's someone, they or people; keep it with "by" when it tells you who did it.`, `Cada frase en activa se monta al azar con ${SC.length} verbos, cada uno con sus objetos y agentes, 12 tiempos y modales y expresiones de tiempo; además hay ${IV.length} rumores con ${RV.length} verbos de comunicación (say, believe, think, report, expect) y ${JOB.length} encargos para have something done, con ${OW.length} dueños distintos. Reescríbela empezando por las palabras que se te dan. No pongas el agente si es someone, they o people; mantenlo con "by" cuando diga quién lo hizo.`)}</p></details>
    </div>
    <BottomBar><button className="btn primary" disabled={!selected} onClick={onStart}>{selected ? L(`Start · ${size} new sentences`, `Empezar · ${size} frases nuevas`) : L('Pick at least one type', 'Elige al menos un tipo')}</button></BottomBar>
    {weak.length > 0 && <div className="section"><h2>{L("Rules you miss most", "Reglas que más fallas")}</h2><div className="weak">{weak.map((item) => <span className="tag" style={{ '--c': 'var(--rs)' } as CSSProperties} key={item.lab}>{ruleName(item.lab)}<em>{item.failed}/{item.seen}</em></span>)}</div></div>}
  </section>;
}
