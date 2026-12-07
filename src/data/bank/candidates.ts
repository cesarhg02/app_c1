// Frases candidatas de las que sale el banco revisado. La app no lo importa: lo usa la
// prueba que garantiza que ninguna frase del banco está escrita a mano.
import { createCol, parse, type Sentence, type VerbForms } from '../../engine/col';
import { createLex, NF, NM, NP, ORG } from '../../engine/lex';
import { mulberry32 } from '../../engine/rng';

const PER_COLLOCATION = 30;
const PER_SKELETON = 2;

/** Formas que casi siempre suenan forzadas con estas collocations. */
const FORCED =
  /^When did | by the time | when (the phone rang|the lights went out|the fire alarm went off|\w+ called|the boss walked in|it started to rain)\b/;

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const PEOPLE = new RegExp(
  `(?<![A-Za-zÀ-ÿ'])(${[
    ...NP.map((n) => n.d),
    ...ORG.map((o) => o.d),
    ...NM,
    ...NF,
    'I', 'you', 'he', 'she', 'we', 'they', 'me', 'him', 'her', 'us', 'them', 'my', 'your', 'his', 'our', 'their',
  ]
    .sort((a, b) => b.length - a.length)
    .map(escape)
    .join('|')})(?![A-Za-zÀ-ÿ])`,
  'gi',
);

/** La frase sin las personas: dos frases con el mismo esqueleto solo cambian de protagonista. */
export const skeleton = (sentence: string): string =>
  sentence.replace(PEOPLE, '@').replace(/@( and | )@/g, '@').replace(/@( and | )@/g, '@').toLowerCase();

function hash(s: string): number {
  let h = 0;
  for (const c of s) h = (Math.imul(h, 31) + c.codePointAt(0)!) | 0;
  return h;
}

export interface Candidates {
  lab: string;
  sentences: Sentence[];
}

export function candidates(raw: string, vf: VerbForms): Candidates[] {
  const lines = raw.trim().split('\n');
  return lines.map((line) => {
    const [collocation] = parse(line);
    const engine = createCol(createLex(mulberry32(hash(collocation.lab)))).make(line, vf);
    const all = Object.fromEntries(Object.keys(vf).map((v) => [v, true]));
    const seen = new Set<string>();
    const shapes = new Map<string, number>();
    const sentences: Sentence[] = [];
    for (let i = 0; i < 3000 && sentences.length < PER_COLLOCATION; i++) {
      const x = engine.one(all);
      if (!x || seen.has(x.sent) || FORCED.test(x.sent)) continue;
      seen.add(x.sent);
      const key = skeleton(x.sent);
      const used = shapes.get(key) ?? 0;
      if (used >= PER_SKELETON) continue;
      shapes.set(key, used + 1);
      sentences.push(x);
    }
    return { lab: collocation.lab, sentences };
  });
}
