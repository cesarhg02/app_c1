import { useMemo, type CSSProperties } from 'react';
import { SUBJ, SPK, VB } from '../../engine/rs';
import { weakestLabels } from '../../history/stats';
import type { TestRecord } from '../../storage/types';
import { TYPES, type RsType } from '../../data/rs';
import { BottomBar } from '../../app/BottomBar';
import { t, L } from '../../i18n';
import { ruleName, rsType } from '../../i18n/content';

export function RsHome({ types, size, tests, onType, onSize, onStart, onHelp }: {
  types: Record<RsType, boolean>; size: number; tests: readonly TestRecord[];
  onType: (type: RsType) => void; onSize: (size: number) => void; onStart: () => void; onHelp: () => void;
}) {
  const weak = useMemo(() => weakestLabels(tests, 'rs', 10), [tests]);
  const selected = Object.values(types).some(Boolean);
  return <section className="view">
    <div className="panel">
      <div className="helprow"><button className="hbtn helpbtn" type="button" onClick={onHelp}><i aria-hidden="true">?</i>{L("How it works", "Cómo funciona")}</button></div>
      <p className="lbl">{L("Sentence types", "Tipos de frase")}</p>
      <div className="chips">{(Object.entries(TYPES) as [RsType, [string, string]][]).map(([type, english]) => { const [name, description] = rsType(type, english); return <button className="chip" style={{ '--c': 'var(--rs)', '--fg': '#fff' } as CSSProperties} aria-pressed={types[type]} key={type} onClick={() => onType(type)}><b>{name}</b><span>{description}</span></button>; })}</div>
      <p className="lbl">{L("How many sentences", "Cuántas frases")}</p>
      <div className="sizes">{[10, 20, 30].map((n) => <button key={n} aria-pressed={size === n} onClick={() => onSize(n)}>{n}</button>)}</div>
      <details className="about"><summary>{t('about')}</summary><p className="note">{L(`Each sentence is built at random from ${VB.length} verb phrases (most with several possible objects), 13 tenses and modals, time and place expressions, ${SUBJ.length} subjects and ${SPK.length} speakers, so you get a fresh mix every time instead of a list to memorise. Type only what comes after the reporting verb; in the report, "me" is you.`, `Cada frase se monta al azar con ${VB.length} expresiones verbales (casi todas con varios complementos posibles), 13 tiempos y modales, expresiones de tiempo y lugar, ${SUBJ.length} sujetos y ${SPK.length} hablantes, así que cada vez sale una mezcla nueva y no una lista que memorizar. Escribe solo lo que va después del verbo de comunicación; en la frase en estilo indirecto, "me" eres tú.`)}</p></details>
    </div>
    <BottomBar><button className="btn primary" disabled={!selected} onClick={onStart}>{selected ? L(`Start · ${size} new sentences`, `Empezar · ${size} frases nuevas`) : L('Pick at least one type', 'Elige al menos un tipo')}</button></BottomBar>
    {weak.length > 0 && <div className="section"><h2>{L("Rules you miss most", "Reglas que más fallas")}</h2><div className="weak">{weak.map((item) => <span className="tag" style={{ '--c': 'var(--rs)' } as CSSProperties} key={item.lab}>{ruleName(item.lab)}<em>{item.failed}/{item.seen}</em></span>)}</div></div>}
  </section>;
}
