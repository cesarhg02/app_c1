// Generador de frases de No / none / not. Port de referencia/nn.js.
//
// IMPORTANTE: consume los números aleatorios en el mismo orden que el original (lo comprueba
// nn.golden.test.ts): baraja el banco, rellena todas las frases y después sortea cuáles
// salen correctas en "Spot the mistake".
import { DEFW, NN_RAW, RULES, type NnWord, type RuleId } from '../data/nn';
import { shuffle } from '../modules/prepositions/testReducer';
import { createLex, PRON, type Person } from './lex';
import type { Rng } from './rng';

export type NnMode = 'pick' | 'spot';

export interface Pattern {
  id: string;
  /** Respuesta correcta */
  a: NnWord;
  r: RuleId;
  /** Frase, con __ en el hueco */
  s: string;
  /** Palabra errónea para "Spot the mistake" */
  w: NnWord;
  /** Fuera de "Spot the mistake" */
  x: boolean;
  /** Solo sujetos en singular */
  sg: boolean;
}

export interface NnItem extends Pattern {
  /** Título de la regla */
  lab: string;
  /** Solo en "Spot the mistake": la frase ya es correcta */
  ok?: boolean;
  /** Solo en "Spot the mistake": palabra subrayada */
  shown?: NnWord;
}

export const parseNn = (raw: string): Pattern[] =>
  raw
    .trim()
    .split('\n')
    .map((line, i) => {
      const [a, r, s, w, f, g] = line.split('¦');
      return {
        id: 'n' + i,
        a: a as NnWord,
        r: r as RuleId,
        s,
        w: (w as NnWord) || DEFW[a as NnWord],
        x: f === 'x',
        sg: g === 'sg',
      };
    });

export const BANK: Pattern[] = parseNn(NN_RAW);

const capitalize = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/** La palabra tal como se escribe en el hueco: con mayúscula si abre la frase o una intervención. */
export const fit = (item: Pick<Pattern, 's'>, word: string): string =>
  /^["“]?__|[?.!]["”] ["“]__/.test(item.s) ? capitalize(word) : word;

/** Texto antes y después del hueco. */
export const splitGap = (item: Pick<Pattern, 's'>): [string, string] => {
  const [before, after] = item.s.split('__');
  return [before, after];
};

/** La frase en texto plano, con la palabra dada o con ____. */
export const plain = (item: Pick<Pattern, 's'>, word?: string): string =>
  item.s.replace('__', word == null ? '____' : fit(item, word));

/** Crea el generador sobre un generador aleatorio (inyectable para los tests). */
export function createNnGen(rng: Rng = () => Math.random()) {
  const lex = createLex(rng);

  function subject(pattern: Pattern): Person {
    for (let i = 0; i < 30; i++) {
      const S = lex.person();
      if (!pattern.sg || !/p$/.test(S.p)) return S;
    }
    return { ...PRON.she };
  }

  const fill = (pattern: Pattern): Pattern => ({
    ...pattern,
    s: lex.render(pattern.s, { S: subject(pattern) }).s,
  });

  /** only: títulos de regla a los que limitarse (para el repaso). */
  return function generate(n: number, mode: NnMode, only?: ReadonlySet<string>): NnItem[] {
    const base = BANK.filter((b) => (mode !== 'spot' || !b.x) && (!only || only.has(RULES[b.r].t)));
    if (!base.length) return [];
    let pool: Pattern[] = [];
    while (pool.length < n) pool = pool.concat(shuffle(base.slice(), rng));
    return pool
      .slice(0, n)
      .map(fill)
      .map((item) => {
        const lab = RULES[item.r].t;
        if (mode !== 'spot') return { ...item, lab };
        const ok = rng() < 0.3;
        return { ...item, lab, ok, shown: ok ? item.a : item.w };
      });
  };
}

export const nnGen = createNnGen();
