import { type CSSProperties, type ReactNode } from 'react';
import { getLang } from '../../i18n';

const hm = (title: string, children: ReactNode) => <div className="hm" style={{ '--c': 'var(--rs)' } as CSSProperties}><b>{title}</b><p>{children}</p></div>;

export function RsHelp() {
  return getLang() === 'es' ? <RsHelpEs /> : <RsHelpEn />;
}

function RsHelpEn() {
  return <>
    <p>You see what someone said, in quotation marks, and turn it into reported speech. Every sentence is generated when you play, mixing verb phrases, tenses and modals, time and place words, subjects and speakers, so you won't see the same list twice.</p>
    <p>Choose the <b>types</b> you want to practise:</p>
    {hm('Statements', <>“I’m ill” → She said (that) she was ill. Tense back-shift, pronouns, time and place words (tomorrow → the next day, here → there).</>)}
    {hm('Questions', <>“Are you coming?” → He asked me if / whether I was coming. “Where do you live?” → She wanted to know where I lived. Statement word order, no do / did.</>)}
    {hm('Commands & requests', <>“Don’t be late.” → He told me not to be late. “Could you help me?” → She asked me to help her.</>)}
    <p>In the report, “me” is you, so “you” in the quote becomes “I / me”.</p>
    <h3>Checking your answer</h3>
    <ul>
      <li>Type only what comes after the words given; they are shown in front of the box. Capitals, full stops and contractions (he'd, wasn't) don't matter.</li>
      <li>The common correct variants are accepted, and after each answer you see the model sentence, the alternatives and the rules that applied.</li>
      <li><b>Don't know</b> shows the answer and counts the sentence as missed.</li>
      <li>After the test you can repeat only the sentences you missed. The start screen shows the rules you miss most.</li>
    </ul>
  </>;
}

function RsHelpEs() {
  return <>
    <p>Ves entre comillas lo que alguien dijo y lo pasas a estilo indirecto. Cada frase se genera en el momento, mezclando expresiones verbales, tiempos y modales, palabras de tiempo y lugar, sujetos y hablantes, así que no verás dos veces la misma lista.</p>
    <p>Elige los <b>tipos</b> que quieras practicar:</p>
    {hm('Afirmaciones', <>“I’m ill” → She said (that) she was ill. Cambian el tiempo verbal, los pronombres y las palabras de tiempo y lugar (tomorrow → the next day, here → there).</>)}
    {hm('Preguntas', <>“Are you coming?” → He asked me if / whether I was coming. “Where do you live?” → She wanted to know where I lived. Orden de frase enunciativa, sin do / did.</>)}
    {hm('Órdenes y peticiones', <>“Don’t be late.” → He told me not to be late. “Could you help me?” → She asked me to help her.</>)}
    <p>En la frase en estilo indirecto, “me” eres tú, así que el “you” de la cita pasa a ser “I / me”.</p>
    <h3>Cómo se corrige</h3>
    <ul>
      <li>Escribe solo lo que va después de las palabras dadas, que aparecen delante de la casilla. Las mayúsculas, el punto final y las contracciones (he'd, wasn't) no importan.</li>
      <li>Se aceptan las variantes correctas habituales, y tras cada respuesta ves la frase modelo, las alternativas y las reglas aplicadas.</li>
      <li><b>No lo sé</b> enseña la respuesta y cuenta la frase como fallada.</li>
      <li>Al terminar puedes repetir solo las frases falladas. La pantalla de inicio muestra las reglas que más fallas.</li>
    </ul>
  </>;
}
