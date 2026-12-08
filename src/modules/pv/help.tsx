import { type CSSProperties, type ReactNode } from 'react';
import { getLang } from '../../i18n';

const hm = (title: string, children: ReactNode) => <div className="hm" style={{ '--c': 'var(--pv)' } as CSSProperties}><b>{title}</b><p>{children}</p></div>;

export function PvHelp() {
  return getLang() === 'es' ? <PvHelpEs /> : <PvHelpEn />;
}

function PvHelpEn() {
  return <>
    <p>You see an active sentence and rewrite it in the passive, starting with the words given. Every sentence is generated when you play, from verbs with their own objects and agents, tenses and modals.</p>
    <p>Choose the <b>types</b> you want to practise:</p>
    {hm('Basic passive', <>All tenses and modals: is built, was being built, has been built, must have been built… Leave out the agent when it’s someone, they or people; keep it with “by” when it tells you who did it.</>)}
    {hm('It is said / is said to…', <>People say that he is rich → It is said that he is rich / He is said to be rich. Watch the infinitive: to be, to be doing, to have done.</>)}
    {hm('Have something done', <>A mechanic repaired my car → I had my car repaired. Have takes the tense of the original verb, and “get” instead of “have” is accepted too.</>)}
    <p>If you add an agent that gives no information (by someone, by people), it is accepted but you get a warning, because in the exam you would leave it out.</p>
    <h3>Checking your answer</h3>
    <ul>
      <li>Type only what comes after the words given; they are shown in front of the box. Capitals, full stops and contractions (he’d, wasn’t) don’t matter.</li>
      <li>The common correct variants are accepted, and after each answer you see the model sentence, the alternatives and the rules that applied.</li>
      <li><b>Don't know</b> shows the answer and counts the sentence as missed.</li>
      <li>After the test you can repeat only the sentences you missed. The start screen shows the rules you miss most.</li>
    </ul>
  </>;
}

function PvHelpEs() {
  return <>
    <p>Ves una frase en activa y la reescribes en pasiva, empezando por las palabras que se te dan. Cada frase se genera en el momento, con verbos que tienen sus propios objetos y agentes, tiempos y modales.</p>
    <p>Elige los <b>tipos</b> que quieras practicar:</p>
    {hm('Pasiva básica', <>Todos los tiempos y modales: is built, was being built, has been built, must have been built… No pongas el agente si es someone, they o people; mantenlo con “by” cuando diga quién lo hizo.</>)}
    {hm('It is said / is said to…', <>People say that he is rich → It is said that he is rich / He is said to be rich. Fíjate en el infinitivo: to be, to be doing, to have done.</>)}
    {hm('Have something done', <>A mechanic repaired my car → I had my car repaired. Have va en el tiempo del verbo original, y también se acepta “get” en lugar de “have”.</>)}
    <p>Si añades un agente que no dice nada (by someone, by people), se acepta pero te avisa, porque en el examen no lo pondrías.</p>
    <h3>Cómo se corrige</h3>
    <ul>
      <li>Escribe solo lo que va después de las palabras dadas, que aparecen delante de la casilla. Las mayúsculas, el punto final y las contracciones (he’d, wasn’t) no importan.</li>
      <li>Se aceptan las variantes correctas habituales, y tras cada respuesta ves la frase modelo, las alternativas y las reglas aplicadas.</li>
      <li><b>No lo sé</b> enseña la respuesta y cuenta la frase como fallada.</li>
      <li>Al terminar puedes repetir solo las frases falladas. La pantalla de inicio muestra las reglas que más fallas.</li>
    </ul>
  </>;
}
