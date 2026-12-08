import { useMemo, useState, type CSSProperties } from 'react';
import { weakestLabels } from '../../history/stats';
import type { TestRecord } from '../../storage/types';
import type { VerbSelection } from '../../engine/col';
import type { ColMode } from './colReducer';
import type { ColModule } from './config';
import { BottomBar } from '../../app/BottomBar';
import { t } from '../../i18n';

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
      <div className="helprow"><button className="hbtn helpbtn" type="button" onClick={onHelp}><i aria-hidden="true">?</i>How it works</button></div>
      <p className="lbl">Mode</p>
      <div className="modes">
        <button className="mode" aria-pressed={mode === 'pick'} onClick={() => onMode('pick')}><b>Which verb?</b><span>Choose {mod.verbList}</span></button>
        <button className="mode" aria-pressed={mode === 'type'} onClick={() => onMode('type')}><b>Write the form</b><span>Type it: {mod.modeExamples}</span></button>
      </div>
      <p className="lbl">Verbs</p>
      <div className="chips">{mod.verbs.map((verb) => <button className="chip" key={verb} style={{ '--c': mod.vc[verb], '--fg': mod.fg[verb] } as CSSProperties} aria-pressed={!!verbs[verb]} onClick={() => onToggleVerb(verb)}><b>{verb}</b><span>{mod.collocations.filter((c) => c.v[0] === verb).length} collocations</span></button>)}</div>
      <p className="lbl">How many sentences</p>
      <div className="sizes">{[10, 20, 30].map((n) => <button key={n} aria-pressed={size === n} onClick={() => onSize(n)}>{n}</button>)}</div>
      <BottomBar><button className="btn primary" disabled={!active} onClick={onStart}>{active ? `Start ${mode === 'pick' ? 'Which verb?' : 'Write the form'} · ${size} sentences` : 'Pick at least one verb'}</button></BottomBar>
      <details className="about"><summary>{t('about')}</summary><p className="note">Sentences come from a reviewed set covering {mod.collocations.length} collocations with different subjects, tenses and time phrases, so each collocation keeps coming back in a different sentence. {mode === 'pick' ? 'Pick the verb that goes in the gap. The card then shows the exact form it takes in that sentence.' : `Type the verb exactly as it goes in the gap (${mod.typeExamples}). Anything already in the sentence, like has or will, stays out.`}{mod.bothNote}</p></details>
    </div>
    {weak.length > 0 && <div className="section"><h2>Collocations you miss most</h2><div className="weak">{weak.map((item) => { const coll = mod.collocations.find((c) => c.lab === item.lab); const verb = coll?.v[0] || 'make'; return <span className="tag" style={{ '--c': mod.vc[verb] } as CSSProperties} key={item.lab}>{item.lab}<em>{item.failed}/{item.seen}</em></span>; })}</div></div>}
    <div className="section">
      <input className="search" type="search" placeholder="Search a collocation" autoComplete="off" value={query} onChange={(event) => setQuery(event.target.value)} />
      {list.some((group) => group.items.length > 0) ? list.filter((group) => group.items.length > 0).map((group) => <div className="grp" style={{ '--c': mod.vc[group.verb] } as CSSProperties} key={group.verb}><h2><i />{group.verb} <span>{group.items.length}</span></h2><div className="words">{group.items.map((item) => <div className="wl" key={item.lab}><b>{item.lab}</b></div>)}</div></div>) : <p className="empty-s">Nothing matches that search.</p>}
    </div>
  </section>;
}
