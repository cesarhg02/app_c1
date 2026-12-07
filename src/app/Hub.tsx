import { statsFor } from '../history/stats';
import { COL } from '../modules/collocations/config';
import type { Kind, TestRecord } from '../storage/types';

/** Módulos que ya se pueden abrir. */
export type Part = 'prep' | 'cl';

const KINDS: Record<Part, Kind[]> = { prep: ['select', 'write'], cl: ['cl'] };

export function Hub({ tests, onOpen }: { tests: readonly TestRecord[]; onOpen: (part: Part) => void }) {
  const sections = [
    { name: 'Grammar', c: 'var(--cl)', intro: 'Structures that come up again and again at C1. Sentences are generated at random every time.', items: [
      ['Reported speech', 'Turn direct speech into reported speech: tense back-shift, pronouns, time and place words.', 'rs'],
      ['Passive', 'Rewrite active sentences in the passive, including reporting verbs and causatives.', 'pv'],
      ['No / none / not', 'Fill the gap or spot the mistake: no + noun, not + verb or adjective, none (of).', 'nn'],
    ] },
    { name: 'Vocabulary', c: 'var(--v)', intro: 'Collocations and fixed phrases that C1 candidates often get wrong.', items: [
      ['Dependent prepositions', 'Flip cards with verbs, nouns and adjectives that take a fixed preposition.', 'prep'],
      ['Make / get / do', COL.cl.hubText(COL.cl.collocations.length), 'cl'],
      ['Give / make', 'Collocations candidates often mix up (make an apology, give a speech, give someone a refund…): choose the verb or write its form.', 'gm'],
    ] },
  ];
  return <section id="vHub" className="view"><div id="hubBody">{sections.map((section) => <div className="hubsec" style={{ '--c': section.c } as React.CSSProperties} key={section.name}>
    <h2><i />{section.name}</h2><p className="secintro">{section.intro}</p><div className="parts">{section.items.map(([title, desc, kind], i) => {
      const part = kind in KINDS ? (kind as Part) : null;
      const stats = part ? statsFor(tests, KINDS[part]) : null;
      return <button className="part" style={{ '--c': section.c } as React.CSSProperties} key={title} onClick={part ? () => onOpen(part) : undefined} disabled={!part}>
        <span className="pn">{i + 1}</span><span><b>{title}</b><span className="d">{desc}</span></span>
        {part ? stats ? <span className="st"><strong>{stats.last}%</strong>last of {stats.n} test{stats.n > 1 ? 's' : ''}</span> : <span className="st">Not started</span> : <span className="soon">Soon</span>}
      </button>;
    })}</div></div>)}</div></section>;
}
