import { CARDS } from './cards';

export function PrepHelp() {
  return <>
    <p>A deck of {CARDS.length} flip cards with verbs, nouns and adjectives that always take the same preposition. Each card shows the phrase with the preposition missing (“depend ___”). Answer and the card flips: right answers go to the green pile, wrong ones to the red pile.</p>
    <h3>Modes</h3>
    <div className="hm" style={{ '--c': 'var(--v)' } as React.CSSProperties}><b>Select Mode</b><p>Pick the preposition from 14 buttons. Quicker, good for a first round or for revising on the go.</p></div>
    <div className="hm" style={{ '--c': 'var(--n)' } as React.CSSProperties}><b>Write Mode</b><p>No options: type the preposition and press <kbd>Enter</kbd>. Closer to the exam, where nobody gives you choices. The keyboard stays open for the whole test, and <kbd>Enter</kbd> also skips the wait after each card.</p></div>
    <h3>Good to know</h3>
    <ul><li><b>Categories</b>: practise verbs, nouns, adjectives or any mix. <b>How many cards</b>: the full deck, or a random 20 or 40.</li><li>Some phrases take two prepositions (“agree with sb about sth”): fill the gaps in order.</li><li>Where two prepositions are both correct (“compare to / with”), either one counts.</li><li>Some cards carry a hint (“charge sb for · a price or a service”) because the preposition changes the meaning.</li><li>After the test you can review only the missed cards. The start screen shows your trickiest cards, and <b>See the word list</b> has every phrase with a search box.</li></ul>
  </>;
}
