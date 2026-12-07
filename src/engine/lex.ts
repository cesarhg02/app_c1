/* Motor de frases: personas, concordancia y plantillas. Port de referencia/lex.js.

   IMPORTANTE: el port consume los números aleatorios en el mismo orden que el original
   (lo comprueba lex.golden.test.ts). No reordenes llamadas a rnd / chance.

   Lenguaje de plantillas
   [a|b|c]        elige una (se puede anidar y admite opción vacía: [just|])
   {S}            sujeto tal cual (I, Tom, my sister, the company)
   {So}           sujeto en posición de objeto (me, Tom, him…)
   {s} {O} {P} {R} pronombre sujeto · objeto · posesivo · reflexivo del sujeto
   {S~be} {S~have} {S~will} {S~isn't} {S~would}  sujeto + auxiliar (contraído al azar con pronombres)
   {s~have} {s~be} {s~will} {s~had}             pronombre sujeto + auxiliar, siempre contraído
   {~verb}        presente simple concordado con el sujeto (want → wants); también {~be} {~was} {~don't} {~isn't} {~hasn't} {~wasn't}
   {X} {Xp} {Xs} {Xo}  otra persona (forma objeto, posesivo, pronombre sujeto, pronombre objeto)
   {N} {Np} {Ns} {No}  un nombre propio distinto del sujeto
   {V0}…{V4} {Vs}  el hueco: base, 3ª persona, pasado, participio, -ing; Vs concuerda con el sujeto
   {T:past} {T?:past}  expresión de tiempo de esa clase (con ? puede omitirse) */

import { NF_RAW, NM_RAW, NP_RAW, ORG_RAW, T } from '../data/lexicon';
import type { Rng } from './rng';

export type Grammar = '1s' | '2' | '3s' | '1p' | '3p';
export type Gender = 'm' | 'f' | 'p' | 'n';
export type PersonKind = 'pro' | 'name' | 'np' | 'org' | 'fix';

export interface Person {
  d: string;
  so: string;
  op: string;
  pos: string;
  refl: string;
  p: Grammar;
  g?: Gender;
  kind: PersonKind;
  obj?: string;
}

export interface PersonOptions {
  noYou?: boolean;
  adult?: boolean;
  not?: string[];
  only?: string[];
}

export interface RenderContext {
  S: Person;
  X?: Person;
  N?: Person;
}

export interface Rendered {
  /** Frase final; el hueco aparece como {V} */
  s: string;
  /** Índice de la forma verbal del hueco, o null si la plantilla no tiene hueco */
  fi: number | null;
}

export const NM: string[] = NM_RAW.split(' ');
export const NF: string[] = NF_RAW.split(' ');

const P3: Record<Gender, [string, string, string, string]> = {
  m: ['he', 'him', 'his', 'himself'],
  f: ['she', 'her', 'her', 'herself'],
  p: ['they', 'them', 'their', 'themselves'],
  n: ['it', 'it', 'its', 'itself'],
};

export function mk(d: string, g: Gender, kind: PersonKind, extra?: Partial<Person>): Person {
  const [so, op, pos, refl] = P3[g];
  return { d, so, op, pos, refl, p: g === 'p' ? '3p' : '3s', g, kind, ...extra };
}

export const PRON: Record<'I' | 'you' | 'he' | 'she' | 'we' | 'they', Person> = {
  I: { d: 'I', so: 'I', op: 'me', pos: 'my', refl: 'myself', p: '1s', kind: 'pro' },
  you: { d: 'you', so: 'you', op: 'you', pos: 'your', refl: 'yourself', p: '2', kind: 'pro' },
  he: { d: 'he', so: 'he', op: 'him', pos: 'his', refl: 'himself', p: '3s', g: 'm', kind: 'pro' },
  she: { d: 'she', so: 'she', op: 'her', pos: 'her', refl: 'herself', p: '3s', g: 'f', kind: 'pro' },
  we: { d: 'we', so: 'we', op: 'us', pos: 'our', refl: 'ourselves', p: '1p', kind: 'pro' },
  they: { d: 'they', so: 'they', op: 'them', pos: 'their', refl: 'themselves', p: '3p', g: 'p', kind: 'pro' },
};

export const NP = NP_RAW.split('|').map((l) => {
  const [d, g, f] = l.split(':');
  return { d, g, k: /k/.test(f || ''), i: /i/.test(f || '') };
});

export const ORG: Person[] = ORG_RAW.split('|').map((l) => {
  const [d, g] = l.split(':');
  return mk(d, g as Gender, 'org');
});

export { T };

export const cap = (s: string): string =>
  s.replace(/^(["“‘']?)(\w)/, (_m, q: string, c: string) => q + c.toUpperCase());

export const sameRef = (a: Person, b: Person): boolean =>
  a.d === b.d ||
  (a.p === '1s' && b.p === '1s') ||
  (a.p === '2' && b.p === '2') ||
  (a.p === '1p' && b.p === '1p') ||
  (a.kind === 'pro' && b.kind === 'pro' && a.p === b.p && a.g === b.g);

/* concordancia */
export const s3 = (v: string): string =>
  ({ have: 'has', be: 'is', do: 'does', go: 'goes' } as Record<string, string>)[v] ||
  (/(s|sh|ch|x|z|o)$/.test(v) ? v + 'es' : /[^aeiou]y$/.test(v) ? v.slice(0, -1) + 'ies' : v + 's');

export function agree(v: string, p: string): string {
  if (v.includes(' ')) {
    const i = v.indexOf(' ');
    return agree(v.slice(0, i), p) + v.slice(i);
  }
  if (/^(can't|can|will|would|must|should|might|could|won't|used)$/.test(v)) return v;
  const sg = p === '3s';
  const one = p === '1s';
  switch (v) {
    case 'be':
      return one ? 'am' : sg ? 'is' : 'are';
    case 'was':
      return one || sg ? 'was' : 'were';
    case "don't":
      return sg ? "doesn't" : "don't";
    case "isn't":
      return one ? 'am not' : sg ? "isn't" : "aren't";
    case "wasn't":
      return one || sg ? "wasn't" : "weren't";
    case "hasn't":
      return sg ? "hasn't" : "haven't";
  }
  return sg ? s3(v) : v;
}

const CON: Record<string, string> = {
  am: "'m",
  are: "'re",
  is: "'s",
  have: "'ve",
  has: "'s",
  will: "'ll",
  would: "'d",
  had: "'d",
};

export const fixArt = (s: string): string =>
  s
    .replace(/(?<![A-Za-zÀ-ÿ])([Aa]) (?=(?:[aiAI]|[eE](?!u)|[oO](?!ne)|u(?!ni|se|su|ro|k)|hour|honest))/g, '$1n ')
    .replace(/(?<![A-Za-zÀ-ÿ])([Aa])n (?=(?:[bcdfgjklmnpqrstvwxyz]|h(?!our|onest)|uni|use|usu|euro|one\b))/g, '$1 ');

/** Crea el motor sobre un generador aleatorio (inyectable para los tests). */
export function createLex(rng: Rng = () => Math.random()) {
  const rnd = <V>(a: readonly V[]): V => a[(rng() * a.length) | 0];
  const chance = (p: number): boolean => rng() < p;

  function wpick<V extends { w?: number | null }>(a: readonly V[]): V {
    const total = a.reduce((s, x) => s + (x.w == null ? 1 : x.w), 0);
    let r = rng() * total;
    for (const x of a) {
      r -= x.w == null ? 1 : x.w;
      if (r < 0) return x;
    }
    return a[a.length - 1];
  }

  function person(o: PersonOptions = {}): Person {
    for (let n = 0; n < 40; n++) {
      const r = rng();
      let P: Person;
      if (r < 0.34) {
        P = PRON[
          rnd(
            o.noYou
              ? (['I', 'he', 'she', 'we', 'they'] as const)
              : (['I', 'I', 'you', 'he', 'she', 'we', 'they'] as const),
          )
        ];
      } else if (r < 0.66) {
        const g = chance(0.5) ? 'm' : 'f';
        P = mk(rnd(g === 'm' ? NM : NF), g, 'name');
      } else if (r < 0.93) {
        const np = rnd(NP);
        if (o.adult && np.k) continue;
        P = mk(np.d, (np.g === '?' ? (chance(0.5) ? 'm' : 'f') : np.g) as Gender, 'np');
      } else {
        const c = rnd<[string, '1p' | '3p']>([
          ['my sister and I', '1p'],
          ['my brother and I', '1p'],
          ['my friends and I', '1p'],
          ['my partner and I', '1p'],
          [`${rnd(NM)} and I`, '1p'],
          [`${rnd(NF)} and ${rnd(NM)}`, '3p'],
          [`${rnd(NF)} and her husband`, '3p'],
          [`${rnd(NM)} and his sister`, '3p'],
        ]);
        P =
          c[1] === '1p'
            ? { ...PRON.we, d: c[0], obj: c[0].replace(/ and I$/, ' and me'), kind: 'np' }
            : mk(c[0], 'p', 'np');
      }
      if (o.not && o.not.includes(P.p)) continue;
      if (o.only && !o.only.includes(P.kind)) continue;
      return { ...P };
    }
    return { ...PRON.I };
  }

  const org = (): Person => ({ ...rnd(ORG) });

  /** Lista explícita "plastic:n,smoking:n" o un grupo: h persona, w adulto, o organización, ow ambos */
  function subject(spec?: string, o: PersonOptions = {}): Person {
    spec = spec || 'h';
    if (spec.includes(':') || spec.includes(',')) {
      const [d, g] = rnd(spec.split(',')).split(':');
      const gender = g === '?' ? (chance(0.5) ? 'm' : 'f') : g || 'n';
      return mk(d, gender as Gender, 'fix');
    }
    if (spec === 'o') return org();
    if (spec === 'ow') return chance(0.5) ? org() : person({ ...o, adult: true });
    return person({ ...o, adult: spec === 'w' || o.adult });
  }

  function other(S: Person): Person {
    for (let i = 0; i < 40; i++) {
      const X = person();
      if (!sameRef(S, X) && !(S.p === '1p' && X.p === '1s') && !(S.p === '1s' && X.p === '1p')) return X;
    }
    return { ...PRON.they };
  }

  function name(not: string[]): Person {
    for (let i = 0; i < 20; i++) {
      const g = chance(0.5) ? 'm' : 'f';
      const n = rnd(g === 'm' ? NM : NF);
      if (!not.includes(n)) return mk(n, g, 'name');
    }
    return mk('Alex', 'm', 'name');
  }

  function subjAux(S: Person, aux: string, always?: boolean): string {
    const a = aux === 'will' || aux === 'would' || aux === 'had' ? aux : agree(aux, S.p);
    if (S.kind === 'pro' && (always || chance(0.55))) return S.so + CON[a];
    return S.d + ' ' + a;
  }

  function alt(s: string): string {
    let previous: string;
    do {
      previous = s;
      s = s.replace(/\[([^[\]]*)\]/, (_m, a: string) => rnd(a.split('|')));
    } while (s !== previous);
    return s;
  }

  function render(tpl: string, ctx: RenderContext): Rendered {
    const S = ctx.S;
    let fi: number | null = null;
    const getX = () => ctx.X || (ctx.X = other(S));
    const getN = () => ctx.N || (ctx.N = name([S.d, ctx.X && ctx.X.d].filter(Boolean) as string[]));

    let t = alt(tpl).replace(/\{([^{}]+)\}/g, (m, k: string): string => {
      if (/^V[0-4s]$/.test(k)) {
        fi = k === 'Vs' ? (S.p === '3s' ? 1 : 0) : +k[1];
        return '\u0001';
      }
      if (k[0] === '~') return agree(k.slice(1), S.p);
      if (k.startsWith('S~')) {
        const a = k.slice(2);
        if (a === "isn't") {
          return S.kind === 'pro' && S.p === '1s'
            ? "I'm not"
            : S.kind === 'pro' && chance(0.5)
              ? subjAux(S, 'be', true) + ' not'
              : S.d + ' ' + agree("isn't", S.p);
        }
        return subjAux(S, a);
      }
      if (k.startsWith('s~')) return subjAux({ ...S, d: S.so, kind: 'pro' }, k.slice(2), true);
      if (k.startsWith('T:') || k.startsWith('T?:')) {
        const c = k.split(':')[1] as keyof typeof T;
        return k[1] === '?' && chance(0.45) ? '' : rnd(T[c]);
      }
      switch (k) {
        case 'S':
          return S.d;
        case 'So':
          return S.kind === 'pro' ? S.op : S.obj || S.d;
        case 's':
          return S.so;
        case 'O':
          return S.op;
        case 'P':
          return S.pos;
        case 'R':
          return S.refl;
        case 'X': {
          const X = getX();
          return X.kind === 'pro' ? X.op : X.obj || X.d;
        }
        case 'Xp':
          return getX().pos;
        case 'Xs':
          return getX().so;
        case 'Xo':
          return getX().op;
        case 'N':
          return getN().d;
        case 'Np':
          return getN().pos;
        case 'Ns':
          return getN().so;
        case 'No':
          return getN().op;
      }
      return m;
    });

    t = t
      .replace(/\s+/g, ' ')
      .replace(/ ([,.?!;:])/g, '$1')
      .replace(/ ”/g, '”')
      .trim();
    t = fixArt(cap(t));
    if (!/[.?!”"]$/.test(t)) t += '.';
    return { s: t.replace('\u0001', '{V}'), fi };
  }

  return { rnd, chance, wpick, alt, render, person, subject, org, other, name };
}

export type Lex = ReturnType<typeof createLex>;
