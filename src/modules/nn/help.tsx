import { type CSSProperties, type ReactNode } from 'react';
import { getLang } from '../../i18n';

const hm = (title: string, color: string, children: ReactNode) => <div className="hm" style={{ '--c': color } as CSSProperties}><b>{title}</b><p>{children}</p></div>;

export function NnHelp() {
  return getLang() === 'es' ? <NnHelpEs /> : <NnHelpEn />;
}

function NnHelpEn() {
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

function NnHelpEs() {
  return <>
    <p>En cada frase va <b>no</b>, <b>none</b> o <b>not</b>. Las frases salen de modelos que cada vez se rellenan con personas y detalles distintos, y cada una pone a prueba una de seis reglas (no + sustantivo, no + comparativo, not + verbo, not + adjetivo, not + a / cuantificador, none). Las reglas están en la pantalla de inicio, y cuando fallas ves la que tocaba.</p>
    <h3>Modos</h3>
    {hm('Rellena el hueco', 'var(--nn)', <>Elige no, none o not para el hueco (también valen las teclas <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd>).</>)}
    {hm('Encuentra el error', 'var(--nn)', <>Como en un ejercicio de corrección: hay una palabra subrayada y más o menos un tercio de las frases ya están bien. Elige <b>Está bien</b> o la palabra que debe sustituir a la subrayada.</>)}
    <h3>Conviene saber</h3>
    <ul><li>Eliges 10, 20 o 30 frases. Al terminar puedes repetir solo las que has fallado.</li>
      <li>La pantalla de inicio muestra las reglas que más fallas, para que sepas cuál repasar.</li></ul>
  </>;
}
