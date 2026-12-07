import { Fragment, type CSSProperties, type ReactNode } from 'react';
import type { ColModule } from './config';

const hm = (title: string, color: string, children: ReactNode) => <div className="hm" style={{ '--c': color } as CSSProperties}><b>{title}</b><p>{children}</p></div>;

export function ColHelp({ mod }: { mod: ColModule }) {
  const keys = <>{mod.verbs.map((verb, index) => <Fragment key={verb}>{index > 0 ? ' ' : null}<kbd>{index + 1}</kbd></Fragment>)}</>;
  return <>
    <p>You get a sentence with one gap. The gap is always a form of {mod.verbList}, and what decides which verb is the collocation: the noun or phrase that follows it. The sentences are a reviewed set built from the collocation list, with different people, tenses, questions, negatives and situations, so you learn the collocation, not the sentence.</p>
    <h3>Modes</h3>
    {hm('Which verb?', mod.color, <>Choose {mod.verbList} with the buttons (or keys {keys}). Tense doesn't matter here: you only decide the verb. After answering you see the exact form it takes in that sentence.</>)}
    {hm('Write the form', mod.color, <>Type only the word that goes in the gap, in the right form: {mod.helpForms}. Anything already in the sentence (has, will, is…) stays out: “She has ___ a mistake” → <i>made</i>. Press <kbd>Enter</kbd> to check.</>)}
    <h3>Good to know</h3>
    <ul>
      <li>A few collocations take both verbs ({mod.helpBoth}). Either one counts. Some sentences also accept a second verb when it is correct there.</li>
      <li>Use the verb buttons to practise one verb only, and pick 10, 20 or 30 sentences.</li>
      <li>After the test you can repeat only the sentences you missed. The start screen shows the collocations you miss most, and the full list with a search box.</li>
    </ul>
  </>;
}
