// Lee los scripts originales aplicándoles las correcciones aprobadas por César, para que
// las pruebas de equivalencia sigan exigiendo que todo lo demás sea idéntico.
// referencia/ no se modifica.
import { readFileSync } from 'node:fs';

/** [archivo, texto original, texto corregido, veces que aparece] */
const CORRECTIONS: [string, string, string, number][] = [
  // "Lucía arrived" salía como "Lucían arrived": la í no contaba como letra.
  ['lex.js', '\\b([Aa]) (?=', '(?<![A-Za-zÀ-ÿ])([Aa]) (?=', 1],
  ['lex.js', '\\b([Aa])n (?=', '(?<![A-Za-zÀ-ÿ])([Aa])n (?=', 1],
  // "My friends and I was hoping to…"
  ['col.js', 'finally managed|was hoping] to', 'finally managed|{~was} hoping] to', 1],
  // "a strong recommendations"
  [
    'gm.js',
    '[a clear|several|a strong] recommendation[s]',
    '[a clear recommendation|several recommendations|a strong recommendation]',
    1,
  ],
  // No / none / not: se quita "She has got not much time".
  ['nn.js', "not¦nq¦{S~have} got __ much time, so let's be quick.\n", '', 1],
  // "No, thanks." también es correcto: cuenta como acierto y deja de ser el error de Spot.
  ['nn.js', '"__, thanks."¦no\n', '"__, thanks."¦not\n', 1],
  [
    'nn.js',
    'want=right(it),ok=v===want;',
    `want=right(it),ok=v===want||(v==='no'&&want==='none'&&it.s==='"Any questions?" "__, thanks."');`,
    1,
  ],
  // '"none, I think."': mayúscula también cuando el hueco abre una intervención entre comillas.
  ['nn.js', '/^["“]?__/.test(s)', '/^["“]?__|[?.!]["”] ["“]__/.test(s)', 1],
  // "I warned us…": quien avisa es otra persona
  ['nn.js', "{S} warned us __ to", "{N} warned us __ to", 1],
  // no se "stays in" un restaurante
  ['nn.js', "The [hotel|restaurant] was __ better", "The hotel was __ better", 1],
  // "answered the phone when I wrote"
  ['nn.js', "__ one [answered the phone|came to the meeting|replied to my message] when I [called|wrote].", "__ one [answered the phone when I called|came to the meeting|replied to my message when I wrote].", 1],
  // "their mind": solo sujetos en singular
  ['nn.js', "made up {P} mind.\n", "made up {P} mind.¦¦¦sg\n", 1],
  // "our job": solo sujetos en singular
  ['nn.js', "{P} car was stolen too.\n", "{P} car was stolen too.¦¦¦sg\n", 1],
  // "Lucía'd better"
  ['nn.js', "[You'd|We'd|{N}'d] better", "[You'd|We'd] better", 1],
  // "petrol… in the till"
  ['nn.js', "We needed [milk|petrol|change], but there was __ [at home|in the station|in the till].", "We needed [milk, but there was __ at home|petrol, but there was __ in the station|change, but there was __ in the till].", 1],
  // "the new car… what the agent said"
  ['nn.js', "The new [flat|office|car] is __ bigger than the old one, despite what [the agent|the salesman] said.", "The new [flat is __ bigger than the old one, despite what the agent|office is __ bigger than the old one, despite what the agent|car is __ bigger than the old one, despite what the salesman] said.", 1],
];

export function readOriginal(file: string): string {
  let source = readFileSync(new URL(`../../referencia/${file}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  for (const [f, from, to, times] of CORRECTIONS) {
    if (f !== file) continue;
    const parts = source.split(from);
    if (parts.length - 1 !== times) throw new Error(`La corrección de ${file} ya no encaja: ${from}`);
    source = parts.join(to);
  }
  return source;
}
