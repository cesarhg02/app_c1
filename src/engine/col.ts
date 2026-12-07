/* Generador de frases con collocations, común a Make / get / do y Give / make.
   Port de referencia/col.js.

   IMPORTANTE: el port consume los números aleatorios en el mismo orden que el original
   (lo comprueba col.golden.test.ts). No reordenes llamadas a rnd / chance / wpick.

   Línea de datos: verbos ¦ etiqueta ¦ tags ¦ sujetos ¦ ítems separados por " ; "
   ítem = un complemento que sigue al verbo (el motor construye la frase alrededor)
        o "=" + una plantilla de frase entera con el hueco {V0}…{V4}/{Vs}
   "@tags:sujetos " al principio de un ítem sustituye los tags / sujetos de la línea
   tags: h hábito (presente simple) · c en curso · o un hecho (pasado, perfecto, futuro, preguntas)
         i algo que se decide hacer (planes, consejos) · r una tarea (could you…, don't forget, I hate…)
         u algo que sale mal (keeps…, always…, try not to) · e "have you ever…?" · n sin expresión de tiempo
   sujetos: h personas (por defecto) · w adultos · o organizaciones · ow ambos · o una lista "plastic:n,smoking:n" */

import { SHAPES } from '../data/shapes';
import { PRON, type Lex, type Person } from './lex';

export interface Item {
  tags: string | null;
  subj: string | null;
  /** f: plantilla de frase entera · c: complemento */
  kind: 'f' | 'c';
  text: string;
}

export interface Collocation {
  v: string[];
  lab: string;
  tags: string;
  subj: string;
  items: Item[];
}

export interface Sentence {
  t: Collocation;
  /** Frase con el hueco marcado como {V} */
  sent: string;
  /** Forma del hueco: 0 base, 1 3ª persona, 2 pasado, 3 participio, 4 -ing */
  fi: number;
  /** Respuestas válidas al escribir la forma */
  forms: string[];
  /** Forma que se enseña como solución */
  model: string;
  lab: string;
  /** Verbos válidos al elegir verbo */
  verbs: string[];
}

/** Verbo → [base, 3ª persona, pasado, participio, -ing] */
export type VerbForms = Record<string, readonly string[]>;
/** Verbos activados en la pantalla de inicio */
export type VerbSelection = Record<string, boolean>;

const TIMEW =
  /\b(yesterday|tomorrow|tonight|today|last (week|night|month|year|quarter)|next (week|month|year|Monday)|ago|this (week|morning|year|month|weekend|term)|on (Monday|Friday|Saturday|Sunday)|every (day|week|morning|evening)|later|soon|at weekends|at the weekend)\b/;

export const SH = SHAPES.map(([t, f, w, o]) => ({ t, f, w, ...(o || {}) }));

export function parse(raw: string): Collocation[] {
  return raw
    .trim()
    .split('\n')
    .filter((l) => l.trim() && !/^\s*#/.test(l))
    .map((l) => {
      const [v, lab, tags, subj, body] = l.split('¦').map((x) => x.trim());
      const items = body.split(' ; ').map((x): Item => {
        x = x.trim();
        let itemTags: string | null = null;
        let itemSubj: string | null = null;
        const m = x.match(/^@([a-zA-Z]*)(?::(\S+))?\s+/);
        if (m) {
          itemTags = m[1] || null;
          itemSubj = m[2] ? m[2].replace(/_/g, ' ') : null;
          x = x.slice(m[0].length);
        }
        return x[0] === '='
          ? { tags: itemTags, subj: itemSubj, kind: 'f', text: x.slice(1).trim() }
          : { tags: itemTags, subj: itemSubj, kind: 'c', text: x };
      });
      return { v: v.split('/'), lab, tags, subj, items };
    });
}

export function createCol(lex: Lex) {
  const { rnd, wpick, render, subject, chance, alt } = lex;

  function make(raw: string, vf: VerbForms) {
    const TPL = parse(raw);

    function one(verbs: VerbSelection): Sentence | null {
      const pool = TPL.filter((t) => t.v.some((v) => verbs[v]));
      const t = rnd(pool);
      const fr = t.items.filter((i) => i.kind === 'f');
      const cs = t.items.filter((i) => i.kind === 'c');
      const it = fr.length && (!cs.length || chance(0.3 + (0.4 * fr.length) / (fr.length + cs.length))) ? rnd(fr) : rnd(cs);
      const spec = it.subj || t.subj || 'h';
      let S: Person;
      let tpl: string;
      if (it.kind === 'f') {
        S = subject(spec);
        tpl = it.text;
      } else {
        const tags = it.tags || t.tags;
        const human = !/^o$/.test(spec) && !spec.includes(':');
        const nonhum = spec.includes(':') || spec === 'o';
        const ok = SH.filter(
          (s) =>
            !(s.f.startsWith('How often') && /easily|quickly|wherever/.test(it.text)) &&
            (tags.includes(s.t) || (s.t === 'o' && !s.fut && tags.includes('P'))) &&
            (!s.fix || human) &&
            !(s.hum && nonhum && !spec.includes('?')),
        );
        const sh = wpick(ok);
        if (sh.fix) {
          S = { ...PRON[sh.fix] };
        } else {
          let k = 0;
          do {
            S = subject(spec);
          } while (sh.notP && sh.notP.includes(S.p) && ++k < 20);
        }
        const ctext = alt(it.text);
        tpl = sh.f;
        if (/n/.test(tags) || TIMEW.test(ctext)) tpl = tpl.replace(/\{T\??:\w+\}/g, '');
        if (/\b(again|twice|over and over)\b/.test(ctext)) {
          tpl = tpl.replace('[again|this time]', 'this time').replace(' [again|once again]', '');
        }
        tpl = tpl.replace('{C}', sh.neg ? ctext.replace(/\b(some|a few)\b/g, 'any') : ctext);
      }
      const r = render(tpl, { S });
      const fi = r.fi;
      if (fi == null) return null;
      const forms = [...new Set(t.v.flatMap((v) => (v === 'get' && fi === 3 ? [vf[v][3], 'gotten'] : [vf[v][fi]])))];
      return { t, sent: r.s, fi, forms, model: vf[t.v[0]][fi], lab: t.lab, verbs: t.v };
    }

    /** Hasta n frases distintas; al principio no repite collocation y después admite tres. */
    function gen(n: number, verbs: VerbSelection): Sentence[] {
      const seen = new Set<string>();
      const labs: Record<string, number> = {};
      const out: Sentence[] = [];
      let g = 0;
      while (out.length < n && g++ < n * 80) {
        const x = one(verbs);
        if (!x || seen.has(x.sent)) continue;
        if ((labs[x.lab] || 0) >= (g < n * 40 ? 1 : 3)) continue;
        seen.add(x.sent);
        labs[x.lab] = (labs[x.lab] || 0) + 1;
        out.push(x);
      }
      return out;
    }

    return { TPL, gen, one };
  }

  return { make };
}
