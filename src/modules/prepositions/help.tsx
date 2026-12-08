import { CARDS } from './cards';
import { getLang } from '../../i18n';

export function PrepHelp() {
  return getLang() === 'es' ? <PrepHelpEs /> : <PrepHelpEn />;
}

function PrepHelpEn() {
  return <>
    <p>A deck of {CARDS.length} flip cards with verbs, nouns and adjectives that always take the same preposition. Each card shows the phrase with the preposition missing (“depend ___”). Answer and the card flips: right answers go to the green pile, wrong ones to the red pile.</p>
    <h3>Modes</h3>
    <div className="hm" style={{ '--c': 'var(--v)' } as React.CSSProperties}><b>Select Mode</b><p>Pick the preposition from 14 buttons. Quicker, good for a first round or for revising on the go.</p></div>
    <div className="hm" style={{ '--c': 'var(--n)' } as React.CSSProperties}><b>Write Mode</b><p>No options: type the preposition and press <kbd>Enter</kbd>. Closer to the exam, where nobody gives you choices. The keyboard stays open for the whole test, and <kbd>Enter</kbd> also skips the wait after each card.</p></div>
    <h3>Good to know</h3>
    <ul><li><b>Categories</b>: practise verbs, nouns, adjectives or any mix. <b>How many cards</b>: the full deck, or a random 20 or 40.</li><li>Some phrases take two prepositions (“agree with sb about sth”): fill the gaps in order.</li><li>Where two prepositions are both correct (“compare to / with”), either one counts.</li><li>Some cards carry a hint (“charge sb for · a price or a service”) because the preposition changes the meaning.</li><li>After the test you can review only the missed cards. The start screen shows your trickiest cards, and <b>See the word list</b> has every phrase with a search box.</li></ul>
  </>;
}

function PrepHelpEs() {
  return <>
    <p>Un mazo de {CARDS.length} tarjetas con verbos, sustantivos y adjetivos que siempre llevan la misma preposición. Cada tarjeta enseña la expresión sin ella (“depend ___”). Contesta y la tarjeta se gira: los aciertos van al montón verde y los fallos al rojo.</p>
    <h3>Modos</h3>
    <div className="hm" style={{ '--c': 'var(--v)' } as React.CSSProperties}><b>Modo elegir</b><p>Tocas la preposición entre 14 botones. Es más rápido: va bien para una primera vuelta o para repasar en cualquier rato.</p></div>
    <div className="hm" style={{ '--c': 'var(--n)' } as React.CSSProperties}><b>Modo escribir</b><p>Sin opciones: escribes la preposición y pulsas <kbd>Intro</kbd>. Se parece más al examen, donde nadie te da alternativas. El teclado se queda abierto durante todo el test, y <kbd>Intro</kbd> también salta la espera entre tarjetas.</p></div>
    <h3>Conviene saber</h3>
    <ul><li><b>Categorías</b>: puedes practicar verbos, sustantivos, adjetivos o mezclarlos. <b>Cuántas tarjetas</b>: el mazo entero, o 20 o 40 al azar.</li><li>Algunas expresiones llevan dos preposiciones (“agree with sb about sth”): rellena los huecos en orden.</li><li>Cuando valen dos preposiciones (“compare to / with”), cualquiera cuenta.</li><li>Algunas tarjetas traen una pista (“charge sb for · a price or a service”) porque la preposición cambia el significado.</li><li>Al terminar puedes repasar solo las que has fallado. La pantalla de inicio muestra las que más te cuestan, y en <b>Ver la lista de palabras</b> están todas las expresiones, con buscador.</li></ul>
  </>;
}
