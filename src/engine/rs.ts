// Generador y corrector de reported speech. Port de referencia/rs.js.
//
// IMPORTANTE: consume los números aleatorios en el mismo orden que el original y corrige
// igual que él (lo comprueba rs.golden.test.ts).
import { NPX, SKIP, TM, VB_RAW, type RsTime, type RsType, type TimeClass } from '../data/rs';
import { createLex, NF, NM } from './lex';
import type { Rng } from './rng';

/** Trozo de texto; b = va en negrita (lo que cambia). */
export interface Run {
  t: string;
  b: boolean;
}

export interface RsItem {
  ty: RsType;
  /** Quién habla */
  who: string;
  /** Frase en estilo directo, entre comillas */
  d: string;
  /** Principio dado de la respuesta ("Anna told me") */
  frame: string;
  /** Resto de la respuesta modelo */
  model: string;
  /** El modelo troceado: los grupos van separados por un espacio, los trozos de un grupo no */
  parts: Run[][];
  /** Respuestas aceptadas, normalizadas */
  acc: string[];
  rules: string[];
  /** Otras opciones que se aceptan, para mostrarlas; vacío si no hay */
  also: string;
  /** Pronombres, lugar y demostrativos que cambian */
  chg: string[];
}

/* ---------- utilidades ---------- */

const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
const jn = (...a: (string | null | undefined)[]): string => a.filter(Boolean).join(' ');

interface Seg {
  a: string[];
  ch: boolean;
  /** Trozos propios, cuando solo parte del texto va en negrita */
  runs?: Run[];
}
const sg = (a: string | string[], ch = false): Seg => ({ a: Array.isArray(a) ? a : [a], ch });

// Mejoras de corrección aprobadas por César (no están en el original):
// los números que salen en las frases valen en letra o en cifra,
const DIGITS: Record<string, string> = { two: '2', three: '3', four: '4', eight: '8', nine: '9' };
// y la grafía americana de las palabras que salen vale como la británica.
const american = (s: string): string =>
  s
    .replace(/\borganiz(?=e|ing\b)/g, 'organis')
    .replace(/\bapologiz(?=e|ing\b)/g, 'apologis')
    .replace(/\bpractic(?=(?:e|es|ed|ing)\b)/g, 'practis')
    .replace(/\bcancel(?=(?:ed|ing)\b)/g, 'cancell')
    .replace(/\bneighbor/g, 'neighbour')
    .replace(/\bcenter\b/g, 'centre')
    .replace(/\bmom\b/g, 'mum');

export function norm(s: string): string {
  const out = String(s)
    .toLowerCase()
    .replace(/[’‘`´]/g, "'")
    .replace(/[.,!?;:"“”()]/g, ' ')
    .replace(/\bwon't\b/g, 'will not')
    .replace(/\bcan't\b/g, 'can not')
    .replace(/\bcannot\b/g, 'can not')
    .replace(/n't\b/g, ' not')
    .replace(/'m\b/g, ' am')
    .replace(/'re\b/g, ' are')
    .replace(/'ve\b/g, ' have')
    .replace(/'ll\b/g, ' will')
    .replace(/\b(two|three|four|eight|nine)\b/g, (w) => DIGITS[w]);
  return american(out).replace(/\s+/g, ' ').trim();
}

function expand(...lists: Seg[][]): string[] {
  const all: string[] = [];
  for (const segs of lists) {
    let out = [''];
    for (const s of segs) {
      const next: string[] = [];
      for (const o of out) for (const a of s.a) next.push(jn(o, a));
      out = next;
    }
    all.push(...out);
  }
  return [...new Set(all.map(norm))];
}

const parts = (segs: Seg[]): Run[][] => segs.filter((s) => s.a[0]).map((s) => s.runs ?? [{ t: s.a[0], b: s.ch }]);

/* ---------- personas ---------- */

type Sex = 'm' | 'f';
interface Speaker {
  n: string;
  g: Sex;
}
export const SPK: Speaker[] = [
  ...NM.map((n): Speaker => ({ n, g: 'm' })),
  ...NF.map((n): Speaker => ({ n, g: 'f' })),
];

const PRO: Record<Sex, { s: string; o: string; p: string }> = {
  f: { s: 'she', o: 'her', p: 'her' },
  m: { s: 'he', o: 'him', p: 'his' },
};

type Num = '1s' | '2' | '3s' | '1p' | '3p';

export interface Subject {
  /** En estilo directo */
  d: string;
  /** En estilo indirecto, según quién habla */
  r: (sp: Speaker) => string;
  p: Num;
  rp: Num;
  /** m, f, p (plural) o ? (se sortea) */
  g?: string;
  w: number;
  name?: 1;
}

const BASE_SUBJ: Subject[] = [
  { d: 'I', r: (sp) => PRO[sp.g].s, p: '1s', rp: '3s', w: 4 },
  { d: 'we', r: () => 'they', p: '1p', rp: '3p', w: 2 },
  { d: 'you', r: () => 'I', p: '2', rp: '1s', w: 1 },
  { d: 'my brother', r: (sp) => `${PRO[sp.g].p} brother`, p: '3s', rp: '3s', g: 'm', w: 1 },
  { d: 'my sister', r: (sp) => `${PRO[sp.g].p} sister`, p: '3s', rp: '3s', g: 'f', w: 1 },
  { d: 'my parents', r: (sp) => `${PRO[sp.g].p} parents`, p: '3p', rp: '3p', w: 1 },
  { d: 'your brother', r: () => 'my brother', p: '3s', rp: '3s', g: 'm', w: 1 },
  { d: 'your friends', r: () => 'my friends', p: '3p', rp: '3p', w: 1 },
];

const OUR = ['neighbours', 'kids', 'teacher', 'boss', 'manager', 'landlord', 'landlady', 'flatmates', 'parents'];

// El orden importa: es el del sorteo.
function subjects(): Subject[] {
  const out = [...BASE_SUBJ];
  for (const [x, g] of NPX) {
    const n: Num = g === 'p' ? '3p' : '3s';
    if (x !== 'brother' && x !== 'sister' && x !== 'parents') {
      out.push({ d: `my ${x}`, r: (sp) => `${PRO[sp.g].p} ${x}`, p: n, rp: n, g, w: 0.14 });
    }
    if (OUR.includes(x) || (g === 'p' && x !== 'grandparents')) {
      out.push({ d: `our ${x}`, r: () => `their ${x}`, p: n, rp: n, g, w: 0.08 });
    }
    if (!['brother', 'friends'].includes(x)) {
      out.push({ d: `your ${x}`, r: () => `my ${x}`, p: n, rp: n, g, w: 0.05 });
    }
  }
  // Los nombres no cambian al reportar.
  for (const [names, g] of [[NM, 'm'], [NF, 'f']] as const) {
    for (const n of names.slice(0, 18)) out.push({ d: n, r: () => n, p: '3s', rp: '3s', g, w: 0.05, name: 1 });
  }
  return out;
}

export const SUBJ: Subject[] = subjects();
const YOU = SUBJ[2];
const QSUBJ: Subject[] = [
  { ...SUBJ[2], w: 5 },
  ...SUBJ.filter((s) => /^your /.test(s.d)).map((s) => ({ ...s, w: 0.4 })),
  ...SUBJ.filter((s) => s.name).map((s) => ({ ...s, w: 0.08 })),
];

/* ---------- verbos y tiempos ---------- */

export interface Verb {
  b: string;
  s: string;
  p: string;
  pp: string;
  g: string;
  /** Complemento, con alternativas [a/b] y huecos {P}, {ME}, {YOU}, {here}, {this} */
  c: string;
  f: string;
}

export const VB: Verb[] = VB_RAW.split('\n').map((l) => {
  const [b, s, p, pp, g, c, f] = l.split('|');
  return { b, s, p, pp, g, c, f: f || '' };
});

export type Tense =
  | 'ps' | 'pc' | 'pp' | 'ppc' | 'past' | 'pastc' | 'will' | 'can' | 'may' | 'must' | 'goingto' | 'haveto' | 'should';

interface TenseDef {
  /** Nombre y en qué se convierte (para la regla) */
  n: string;
  to: string;
  /** Peso en el sorteo */
  w: number;
  /** Si el verbo (por sus marcas) admite este tiempo */
  ok: (f: string) => boolean;
  /** Clase de expresiones de tiempo */
  tm: (f: string) => TimeClass | null;
}

const planned = (f: string): boolean => !/[xbm]/.test(f);

// El orden de las claves importa: es el del sorteo.
export const TN: Record<Tense, TenseDef> = {
  ps: { n: 'present simple', to: 'past simple', w: 2, ok: (f) => /[hsx]/.test(f), tm: (f) => (/h/.test(f) ? 'habit' : null) },
  pc: { n: 'present continuous', to: 'past continuous', w: 2, ok: (f) => /c/.test(f), tm: () => 'now' },
  pp: { n: 'present perfect', to: 'past perfect', w: 2, ok: (f) => !/x/.test(f), tm: () => 'perf' },
  ppc: { n: 'present perfect continuous', to: 'past perfect continuous', w: 1, ok: (f) => /c/.test(f) && /d/.test(f), tm: () => 'dur' },
  past: { n: 'past simple', to: 'past perfect', w: 2, ok: () => true, tm: () => 'past' },
  pastc: { n: 'past continuous', to: 'past perfect continuous', w: 1, ok: (f) => /c/.test(f) && /d/.test(f), tm: () => 'pastc' },
  will: { n: 'will', to: 'would', w: 2, ok: () => true, tm: () => 'fut' },
  can: { n: 'can', to: 'could', w: 1, ok: planned, tm: () => 'fut' },
  may: { n: 'may', to: 'might', w: 1, ok: () => true, tm: () => 'fut' },
  must: { n: 'must', to: 'had to', w: 1, ok: planned, tm: () => 'fut' },
  goingto: { n: 'be going to', to: 'was / were going to', w: 1, ok: planned, tm: () => 'fut' },
  haveto: { n: 'have to', to: 'had to', w: 1, ok: planned, tm: () => 'fut' },
  should: { n: 'should', to: 'should (no change)', w: 1, ok: planned, tm: () => 'fut' },
};

const bePres = (p: Num): string => (p === '1s' ? 'am' : p === '3s' ? 'is' : 'are');
const bePast = (p: Num): string => (p === '1s' || p === '3s' ? 'was' : 'were');

interface Direct {
  aux: string | null;
  main: string;
  /** Auxiliar y verbo en la pregunta, cuando no son los de la afirmación */
  qa?: string;
  qm?: string;
}

/** Verbo en estilo directo. */
function dParts(t: Tense, p: Num, v: Verb): Direct {
  const s3 = p === '3s';
  switch (t) {
    case 'ps':
      return { aux: null, main: s3 ? v.s : v.b, qa: s3 ? 'does' : 'do', qm: v.b };
    case 'pc':
      return { aux: bePres(p), main: v.g };
    case 'pp':
      return { aux: s3 ? 'has' : 'have', main: v.pp };
    case 'ppc':
      return { aux: s3 ? 'has' : 'have', main: `been ${v.g}` };
    case 'past':
      return { aux: null, main: v.p, qa: 'did', qm: v.b };
    case 'pastc':
      return { aux: bePast(p), main: v.g };
    case 'goingto':
      return { aux: bePres(p), main: `going to ${v.b}` };
    case 'haveto':
      return { aux: null, main: `${s3 ? 'has' : 'have'} to ${v.b}`, qa: s3 ? 'does' : 'do', qm: `have to ${v.b}` };
    default:
      return { aux: t, main: v.b };
  }
}

/** Formas del verbo que valen en estilo indirecto; la primera es la del modelo. */
function rVerb(t: Tense, p: Num, v: Verb): string[] {
  switch (t) {
    case 'ps':
      return [v.p];
    case 'pc':
      return [`${bePast(p)} ${v.g}`];
    case 'pp':
      return [`had ${v.pp}`];
    case 'ppc':
      return [`had been ${v.g}`];
    case 'past':
      return [`had ${v.pp}`, v.p];
    case 'pastc':
      return [`had been ${v.g}`, `${bePast(p)} ${v.g}`];
    case 'will':
      return [`would ${v.b}`];
    case 'can':
      return [`could ${v.b}`];
    case 'may':
      return [`might ${v.b}`];
    case 'must':
      return [`had to ${v.b}`, `must ${v.b}`];
    case 'goingto':
      return [`${bePast(p)} going to ${v.b}`];
    case 'haveto':
      return [`had to ${v.b}`];
    case 'should':
      return [`should ${v.b}`];
  }
}

/* ---------- complemento ---------- */

const possD = (su: Subject): string =>
  ({ '1s': 'my', '1p': 'our', '2': 'your', '3s': su.g === 'f' ? 'her' : 'his', '3p': 'their' })[su.p];
const possR = (su: Subject, sp: Speaker): string =>
  su.d === 'I'
    ? PRO[sp.g].p
    : ({ '1s': 'my', '3p': 'their', '3s': su.g === 'f' ? 'her' : 'his' } as Record<string, string>)[su.rp];

/** [en directo, en indirecto, clase] */
type Change = [string, string, 'p' | 'here' | 'this'];

/** Rellena los huecos del complemento en estilo directo ('d') o indirecto ('r'). */
function fillC(tpl: string, mode: 'd' | 'r', su: Subject, sp: Speaker, chg?: Change[]) {
  let t = '';
  const runs: Run[] = [];
  for (const p of tpl.split(/(\{\w+\})/)) {
    if (!p) continue;
    if (p[0] !== '{') {
      t += p;
      runs.push({ t: p, b: false });
      continue;
    }
    let d: string;
    let r: string;
    let k: Change[2] = 'p';
    if (p === '{P}') [d, r] = [possD(su), possR(su, sp)];
    else if (p === '{ME}') [d, r] = ['me', PRO[sp.g].o];
    else if (p === '{YOU}') [d, r] = ['you', 'me'];
    else if (p === '{here}') [d, r, k] = ['here', 'there', 'here'];
    else [d, r, k] = ['this', 'that', 'this'];
    const w = mode === 'd' ? d : r;
    t += w;
    const changed = mode === 'r' && d !== r;
    runs.push({ t: w, b: changed });
    if (changed) chg?.push([d, r, k]);
  }
  return { t, runs };
}

/**
 * Respuestas de una afirmación o pregunta. segs termina en [verbo, complemento, tiempo].
 * Añade a las del original las variantes aprobadas por César.
 */
function variants(segs: Seg[], ty: RsType, tk: Tense, v: Verb, tm: RsTime | null): Seg[][] {
  const head = segs.slice(0, -3);
  const [verb, comp, time] = segs.slice(-3);
  // Obligación en el futuro: también "would have to".
  const verbs = sg(tm && (tk === 'must' || tk === 'haveto') ? [...verb.a, `would have to ${v.b}`] : verb.a);
  // El verbo de la subordinada también puede retroceder.
  const c = comp.a[0];
  const comps = sg(c.includes('how it works') ? [c, c.replace('how it works', 'how it worked')] : [c]);
  const lists = [[...head, verbs, comps, time]];
  // "recently" y "lately" pueden ir tras el primer auxiliar o tras "been".
  if (tm && (tm[0] === 'recently' || tm[0] === 'lately')) {
    const mid = verbs.a.flatMap((x) => [x.replace(' ', ` ${tm[0]} `), x.replace(' been ', ` been ${tm[0]} `)]);
    lists.push([...head, sg(mid), comps]);
  }
  // En las afirmaciones, la expresión de tiempo puede ir delante ("then" no: significaría "después").
  if (tm && ty === 's') lists.push([sg(time.a.filter((t) => t !== 'then')), ...head, verbs, comps]);
  return lists;
}

/* ---------- generador ---------- */

const TIMEQ = ['when', 'how long', 'how often'];
const QTENSES: Tense[] = ['ps', 'pc', 'pp', 'ppc', 'past', 'will', 'can', 'goingto', 'haveto'];

/** Crea el generador sobre un generador aleatorio (inyectable para los tests). */
export function createRsGen(rng: Rng = () => Math.random()) {
  const { alt } = createLex(rng);
  const rnd = <T>(a: readonly T[]): T => a[(rng() * a.length) | 0];
  const chance = (p: number): boolean => rng() < p;
  function wpick<T extends { w?: number }>(a: readonly T[]): T {
    const total = a.reduce((s, x) => s + (x.w || 1), 0);
    let r = rng() * total;
    for (const x of a) {
      r -= x.w || 1;
      if (r < 0) return x;
    }
    return a[0];
  }

  /** Una frase; null si la combinación sorteada no vale. */
  function item(types: readonly RsType[]): RsItem | null {
    const ty = rnd(types);
    const sp = rnd(SPK);
    const v0 = rnd(VB);
    const c = alt(v0.c.replace(/\[([^\]]*)\]/g, (_m, x: string) => `[${x.split('/').join('|')}]`)).trim();
    const v: Verb = { ...v0, c };
    const skip = SKIP[`${v.b} ${v.c}`] ?? {};
    const times = (list: readonly RsTime[]): RsTime[] => list.filter((t) => !skip.tm?.includes(t[0]));
    const f = v.f;
    const chg: Change[] = [];
    const rules: string[] = [];
    const hasME = /\{ME\}/.test(v.c);
    const hasYOU = /\{YOU\}/.test(v.c);
    let direct: string;
    let frame: string;
    let segs: Seg[];
    /** Listas de trozos con las que se forman las respuestas aceptadas */
    let lists: Seg[][];

    const timeSeg = (tm: RsTime | null): Seg => (tm ? sg(tm[1] || [tm[0]], !!tm[1]) : sg(''));

    if (ty === 'c') {
      if (/[xmk]/.test(f) || hasYOU || skip.cmd === 'no') return null;
      const kinds =
        skip.cmd === 'pos' ? ['imp', 'imp', 'req'] : skip.cmd === 'imp' ? ['imp'] : ['imp', 'imp', 'neg', 'req'];
      const kind = /b/.test(f) || skip.cmd === 'neg' ? 'neg' : rnd(kinds);
      const pool = /n/.test(f) ? [] : times(TM.fut.filter((t) => !/year|month|after tomorrow/.test(t[0])));
      const tm = pool.length && chance(0.45) ? rnd(pool) : null;
      const cD = fillC(v.c, 'd', YOU, sp);
      const cR = fillC(v.c, 'r', YOU, sp, chg);
      const body = jn(v.b, cD.t, tm?.[0]);
      const tSeg = timeSeg(tm);
      const comp: Seg = { a: [cR.t], ch: false, runs: cR.runs };
      if (kind === 'req') {
        direct = `“Could you ${body}, please?”`;
        frame = `${sp.n} asked me`;
        rules.push('Request → asked me + to-infinitive');
        segs = [sg('to', true), sg(v.b), comp, tSeg];
        lists = [segs, [sg(['if', 'whether']), sg('I'), sg(`could ${v.b}`), sg(cR.t), tSeg]];
      } else {
        direct = kind === 'neg' ? `“Don't ${body}.”` : `“${cap(body)}.”`;
        frame = `${sp.n} told me`;
        rules.push(kind === 'neg' ? 'Negative imperative → told me not to' : 'Imperative → told me to');
        segs = [sg(kind === 'neg' ? 'not to' : 'to', true), sg(v.b), comp, tSeg];
        lists = [segs];
      }
      if (tm?.[1]) rules.push(`${tm[0]} → ${tm[1][0]}`);
    } else {
      const q = ty === 'q';
      let su = wpick(q ? QSUBJ : SUBJ);
      if (su.name && su.d === sp.n) return null;
      if (skip.s?.some((noun) => su.d.endsWith(noun))) return null;
      if (su.g === '?') su = { ...su, g: chance(0.5) ? 'm' : 'f' };
      if (hasME && (q || su.d === 'I' || su.d === 'we')) return null;
      if (hasYOU && su.d === 'you') return null;
      let ks = (Object.keys(TN) as Tense[]).filter((k) => TN[k].ok(f) && !skip.t?.includes(k));
      if (q) ks = ks.filter((k) => QTENSES.includes(k));
      if (!ks.length) return null;
      let tk: Tense;
      let wh: string | null = null;
      if (q && chance(0.5)) {
        const o: [string, Tense][] = [];
        for (const k of ks) {
          if (['ps', 'pc', 'pp', 'ppc', 'past', 'goingto'].includes(k) && !/know|understand/.test(v.b)) o.push(['why', k]);
          if (['past', 'will', 'goingto'].includes(k)) o.push(['when', k]);
          if (k === 'ppc') o.push(['how long', k]);
          if (k === 'ps' && /h/.test(f)) o.push(['how often', k]);
        }
        const asked = o.filter(([w, k]) => !skip.q?.some((x) => x === w || x === `${w} ${k}`));
        if (!asked.length) return null;
        [wh, tk] = rnd(asked);
      } else {
        tk = wpick(ks.map((k) => ({ k, w: TN[k].w }))).k;
      }
      const tense = TN[tk];
      const tc = tense.tm(f);
      const pool = tc && !/n/.test(f) ? times(TM[tc]) : [];
      let tm = !TIMEQ.includes(wh as string) && pool.length && chance(0.65) ? rnd(pool) : null;
      if (tm && tm[0] === 'when you called' && su.d === 'you') tm = null;
      if (tm && tk === 'can' && /year|month/.test(tm[0])) tm = null;
      const dp = dParts(tk, su.p, v);
      const cD = fillC(v.c, 'd', su, sp);
      const cR = fillC(v.c, 'r', su, sp, chg);
      if (q) {
        direct = `“${cap(jn(wh, dp.qa || dp.aux, su.d, dp.qm || dp.main, cD.t, tm?.[0]))}?”`;
      } else {
        let head = jn(su.d, dp.aux, dp.main);
        const short = ({ am: "'m", are: "'re", have: "'ve", will: "'ll" } as Record<string, string>)[dp.aux ?? ''];
        if (short && ['I', 'we', 'you'].includes(su.d) && chance(0.6)) head = `${su.d}${short} ${dp.main}`;
        direct = `“${cap(jn(head, cD.t, tm?.[0]))}.”`;
      }
      const rs = su.r(sp);
      if (rs !== su.d) chg.push([su.d, rs, 'p']);
      const rv = rVerb(tk, su.rp, v);
      segs = [sg(rs, rs !== su.d), sg(rv, tk !== 'should'), { a: [cR.t], ch: false, runs: cR.runs }, timeSeg(tm)];
      if (q) {
        if (wh) {
          segs.unshift(sg(wh));
          rules.push('Wh- question → statement word order');
        } else {
          segs.unshift(sg(['if', 'whether'], true));
          rules.push('Yes/no question → if / whether');
        }
        frame = rnd([`${sp.n} asked me`, `${sp.n} wanted to know`]);
      } else {
        frame = chance(0.5) ? `${sp.n} said` : `${sp.n} told me`;
      }
      lists = variants(segs, ty, tk, v, tm);
      rules.unshift(`${tense.n} → ${tense.to}`);
      if (tm?.[1]) rules.push(`${tm[0]} → ${tm[1][0]}`);
    }

    if (chg.some((c) => c[2] === 'p')) rules.push('Pronouns & possessives');
    if (chg.some((c) => c[2] === 'here')) rules.push('here → there');
    if (chg.some((c) => c[2] === 'this')) rules.push('this → that');
    const also = segs.filter((s) => s.a.length > 1).map((s) => s.a.join(' / '));
    // En las peticiones, la segunda lista es "if I could…".
    if (ty === 'c' && lists[1]) also.push(jn(...lists[1].map((s) => s.a[0])));
    return {
      ty,
      who: sp.n,
      d: direct,
      frame,
      model: jn(...segs.map((s) => s.a[0])),
      parts: parts(segs),
      acc: expand(...lists),
      rules,
      also: also.join(' · '),
      chg: chg.map((c) => `${c[0]} → ${c[1]}`),
    };
  }

  /** n frases distintas de los tipos elegidos. */
  return function generate(n: number, types: readonly RsType[]): RsItem[] {
    const seen = new Set<string>();
    const out: RsItem[] = [];
    let guard = 0;
    while (out.length < n && guard++ < n * 60) {
      const it = item(types);
      if (it && !seen.has(it.d)) {
        seen.add(it.d);
        out.push(it);
      }
    }
    return out;
  };
}

export const rsGen = createRsGen();

/* ---------- corrector ---------- */

export function rsMatch(it: RsItem, raw: string): boolean {
  const frame = norm(it.frame);
  // El "that" inicial solo es opcional en las afirmaciones ("that if…" o "that to…" están mal).
  const noThat = (s: string): string => (it.ty === 's' ? s.replace(/^that /, '') : s);
  const u = noThat(norm(raw));
  // 'd puede ser had o would: se prueban las dos. Delante de "to" no es had ("he'd to" está anticuado).
  const readings = /'d\b/.test(u) ? [u.replace(/'d\b(?! to\b)/g, ' had'), u.replace(/'d\b/g, ' would')] : [u];
  return readings.some((reading) => {
    let x = reading.replace(/\s+/g, ' ').trim();
    if (x.startsWith(`${frame} `)) x = noThat(norm(x.slice(frame.length + 1)));
    return it.acc.includes(x);
  });
}
