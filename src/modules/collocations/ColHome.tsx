import { useMemo, useState, type CSSProperties } from 'react';
import { weakestLabels } from '../../history/stats';
import type { TestRecord } from '../../storage/types';
import type { VerbSelection } from '../../engine/col';
import type { ColMode } from './colReducer';
import type { ColModule } from './config';
import { BottomBar } from '../../app/BottomBar';
import { t, L } from '../../i18n';

export function ColHome({ mod, mode, verbs, size, tests, onMode, onToggleVerb, onSize, onStart, onHelp }: {
  mod: ColModule; mode: ColMode; verbs: VerbSelection; size: number; tests: readonly TestRecord[];
  onMode: (m: ColMode) => void; onToggleVerb: (v: string) => void; onSize: (n: number) => void; onStart: () => void; onHelp: () => void;
}) {
  const [query, setQuery] = useState('');
  const weak = useMemo(() => weakestLabels(tests, mod.id), [tests, mod.id]);
  const active = Object.values(verbs).some(Boolean);
  const list = mod.verbs.map((v) => ({ verb: v, items: mod.collocations.filter((c) => c.v[0] === v && c.lab.toLowerCase().includes(query.trim().toLowerCase())) }));
  return <section className="view" style={{ '--rs': mod.color } as CSSProperties}>
    <div className="panel">
      <div className="helprow"><button className="hbtn helpbtn" type="button" onClick={onHelp}><i aria-hidden="true">?</i>{L("How it works", "Cómo funciona")}</button></div>
      <p className="lbl">{L("Mode", "Modo")}</p>
      <div className="modes">
        <button className="mode" aria-pressed={mode === 'pick'} onClick={() => onMode('pick')}><b>{L("Which verb?", "¿Qué verbo?")}</b><span>{L("Choose", "Elige")} {mod.verbList}</span></button>
        <button className="mode" aria-pressed={mode === 'type'} onClick={() => onMode('type')}><b>{L("Write the form", "Escribe la forma")}</b><span>{L("Type it", "Escríbela")}: {mod.modeExamples}</span></button>
      </div>
      <p className="lbl">{L("Verbs", "Verbos")}</p>
      <div className="chips">{mod.verbs.map((verb) => <button className="chip" key={verb} style={{ '--c': mod.vc[verb], '--fg': mod.fg[verb] } as CSSProperties} aria-pressed={!!verbs[verb]} onClick={() => onToggleVerb(verb)}><b>{verb}</b><span>{mod.collocations.filter((c) => c.v[0] === verb).length} collocations</span></button>)}</div>
      <p className="lbl">{L("How many sentences", "Cuántas frases")}</p>
      <div className="sizes">{[10, 20, 30].map((n) => <button key={n} aria-pressed={size === n} onClick={() => onSize(n)}>{n}</button>)}</div>
      <details className="about"><summary>{t('about')}</summary><p className="note">{L(`Sentences come from a reviewed set covering ${mod.collocations.length} collocations with different subjects, tenses and time phrases, so each collocation keeps coming back in a different sentence.`, `Las frases salen de un conjunto revisado que cubre ${mod.collocations.length} collocations, con distintos sujetos, tiempos verbales y expresiones de tiempo: así cada collocation vuelve a aparecer en frases diferentes.`)} {mode === 'pick' ? L('Pick the verb that goes in the gap. The card then shows the exact form it takes in that sentence.', 'Elige el verbo que va en el hueco. Después la tarjeta muestra la forma exacta que toma en esa frase.') : L(`Type the verb exactly as it goes in the gap (${mod.typeExamples}). Anything already in the sentence, like has or will, stays out.`, `Escribe el verbo tal como va en el hueco (${mod.typeExamples}). Lo que ya está en la frase, como has o will, no se repite.`)}{mod.bothNote}</p></details>
    </div>
    <BottomBar><button className="btn primary" disabled={!active} onClick={onStart}>{active ? L(`Start ${mode === 'pick' ? 'Which verb?' : 'Write the form'} · ${size} sentences`, `Empezar · ${size} frases`) : L('Pick at least one verb', 'Elige al menos un verbo')}</button></BottomBar>
    {weak.length > 0 && <div className="section"><h2>{L("Collocations you miss most", "Collocations que más fallas")}</h2><div className="weak">{weak.map((item) => { const coll = mod.collocations.find((c) => c.lab === item.lab); const verb = coll?.v[0] || 'make'; return <span className="tag" style={{ '--c': mod.vc[verb] } as CSSProperties} key={item.lab}>{item.lab}<em>{item.failed}/{item.seen}</em></span>; })}</div></div>}
    <div className="section">
      <input className="search" type="search" placeholder={L("Search a collocation", "Busca una collocation")} autoComplete="off" value={query} onChange={(event) => setQuery(event.target.value)} />
      {list.some((group) => group.items.length > 0) ? list.filter((group) => group.items.length > 0).map((group) => <div className="grp" style={{ '--c': mod.vc[group.verb] } as CSSProperties} key={group.verb}><h2><i />{group.verb} <span>{group.items.length}</span></h2><div className="words">{group.items.map((item) => <div className="wl" key={item.lab}><b>{item.lab}</b></div>)}</div></div>) : <p className="empty-s">{L("Nothing matches that search.", "No hay nada con esa búsqueda.")}</p>}
    </div>
  </section>;
}
