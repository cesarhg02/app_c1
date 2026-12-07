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
