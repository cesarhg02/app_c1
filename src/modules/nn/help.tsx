import { type CSSProperties, type ReactNode } from 'react';

const hm = (title: string, color: string, children: ReactNode) => <div className="hm" style={{ '--c': color } as CSSProperties}><b>{title}</b><p>{children}</p></div>;

export function NnHelp() {
  return <>
    <p>Each sentence needs <b>no</b>, <b>none</b> or <b>not</b>. The sentences come from patterns that are filled in with different people and details every time, and each one tests one of six rules (no + noun, no + comparative, not + verb, not + adjective, not + a / quantifier, none). The rules are listed on the start screen, and after every answer you see the one that applied.</p>
    <h3>Modes</h3>
    {hm('Fill the gap', 'var(--nn)', <>Choose no, none or not for the gap (keys <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> work too).</>)}
    {hm('Spot the mistake', 'var(--nn)', <>Like an error-correction task: one word is underlined and about a third of the sentences are already right. Choose <b>Correct</b>, or the word that should replace the underlined one.</>)}
    <h3>Good to know</h3>
    <ul><li>Pick 10, 20 or 30 sentences. After the test you can repeat only the ones you missed.</li>
      <li>The start screen shows the rules you miss most, so you know which one to review.</li></ul>
  </>;
}
