// Generador y corrector de la voz pasiva. Port de referencia/pv.js.
//
// IMPORTANTE: consume los números aleatorios en el mismo orden que el original y corrige
// igual que él (lo comprueba pv.golden.test.ts).
import {
  CT,
  IA,
  IS,
  IV_RAW,
  JOB_RAW,
  OWNERS,
  RV,
  SC_RAW,
  SKIP_TIME,
  T1,
  type Agent,
  type HaveTense,
  type Num,
  type Owner,
  type PvType,
  type Tense,
} from '../data/pv';
import { NF, NM } from './lex';
import type { Rng } from './rng';

export interface Verb {
  b: string;
  s: string;
  p: string;
  pp: string;
  g: string;
}

/** Trozo del modelo; b = va en negrita (lo que cambia). */
export interface Part {
  t: string;
  b: boolean;
}

export interface PvItem {
  ty: PvType;
  /** Instrucción de la tarjeta */
  lab: string;
  /** Frase activa */
  d: string;
  /** Principio dado de la respuesta */
  frame: string;
  /** Resto de la respuesta modelo */
  model: string;
  /** El modelo troceado, para marcar lo que cambia */
  parts: Part[];
  /** Respuestas aceptadas, normalizadas */
  acc: string[];
  rules: string[];
  /** Otra opción que se acepta, para mostrarla; vacío si no hay */
  also: string;
}

export interface PvMatch {
  ok: boolean;
  /** Agente que sobra porque no aporta información */
  warn?: string | null;
}

/* ---------- utilidades ---------- */

const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
const jn = (...a: (string | null | undefined)[]): string => a.filter(Boolean).join(' ');

interface Seg {
  a: string[];
  ch: boolean;
}
const sg = (a: string, ch = false): Seg => ({ a: [a], ch });

// Mejoras de corrección aprobadas por César (no están en el original):
// los números que salen en las frases valen en letra o en cifra,
const DIGITS: Record<string, string> = { two: '2', three: '3', four: '4', six: '6', seven: '7', eight: '8', ten: '10' };
const digits = (s: string): string =>
  s
    .replace(/\b(?:a|one) hundred\b/g, '100')
    .replace(/\b(?:a|one) million\b/g, '1 million')
    .replace(/\bnineteenth\b/g, '19th')
    .replace(/\b(two|three|four|six|seven|eight|ten)\b/g, (w) => DIGITS[w]);
// "recently" puede ir tras el primer auxiliar (has recently been replaced; en la pasiva
// también tras "been": has been recently replaced),
const mid = (vp: string): string => vp.replace(' ', ' recently ');
// y estos sujetos admiten el verbo en singular y en plural.
const BOTH_NUMBERS = ['the fish', 'the series', 'the whole class'];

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
    .replace(/'s been\b/g, ' has been')
    .replace(/\bgotten\b/g, 'got')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^that /, '');
  return digits(out);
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

const parts = (segs: Seg[]): Part[] => segs.filter((s) => s.a[0]).map((s) => ({ t: s.a[0], b: s.ch }));
const model = (segs: Seg[]): string => jn(...segs.map((s) => s.a[0]));

const verb = (raw: string): Verb => {
  const [b, s, p, pp, g] = raw.split('|');
  return { b, s, p, pp, g };
};

const bePres = (p: Num): string => (p === '1s' ? 'am' : p === '3s' ? 'is' : 'are');
const bePast = (p: Num): string => (p === '1s' || p === '3s' ? 'was' : 'were');
const num = (n: Num): Num => (n === 'p' ? '3p' : n === 's' ? '3s' : n);
const have = (p: Num): string => (p === '3s' ? 'has' : 'have');

/* ---------- tablas ---------- */

export const SC = SC_RAW.map(([f, o, a, fl]) => ({ v: verb(f), o, a, f: fl }));
export const IV = IV_RAW.map(([f, t, fl]) => ({ v: verb(f), t, f: fl }));
export const JOB = JOB_RAW.map(([a, f, o, fl]) => ({ a, v: verb(f), o, f: fl }));

const named = (names: string[], r: string): Owner[] =>
  names.slice(0, 10).map((n) => ({ a: `${n}'s`, s: n, p: '3s', r, sw: 1, w: 0.3 }));
export const OW: Owner[] = [...OWNERS, ...named(NM, 'his'), ...named(NF, 'her')];

interface TenseDef {
  /** Peso en el sorteo */
  w: number;
  /** Regla que se muestra */
  l: string;
  /** Modales posibles */
  m?: string[];
  /** Verbo en activa */
  a: (p: Num, v: Verb, m: string | null) => string;
  /** Verbo en pasiva */
  ps: (p: Num, v: Verb, m: string | null) => string;
  /** Expresiones de tiempo */
  tm: keyof typeof T1 | null;
  /** La expresión de tiempo es obligatoria */
  must?: boolean;
}

// El orden de las claves importa: es el del sorteo.
export const PT: Record<Tense, TenseDef> = {
  ps: { w: 2, l: 'Present simple passive: am / is / are + pp', a: (p, v) => (p === '3s' ? v.s : v.b), ps: (p, v) => `${bePres(p)} ${v.pp}`, tm: 'habit' },
  pc: { w: 2, l: 'Present continuous passive: is / are being + pp', a: (p, v) => `${bePres(p)} ${v.g}`, ps: (p, v) => `${bePres(p)} being ${v.pp}`, tm: 'now' },
  pp: { w: 2, l: 'Present perfect passive: has / have been + pp', a: (p, v) => `${have(p)} ${v.pp}`, ps: (p, v) => `${have(p)} been ${v.pp}`, tm: 'perf' },
  past: { w: 2, l: 'Past simple passive: was / were + pp', a: (_p, v) => v.p, ps: (p, v) => `${bePast(p)} ${v.pp}`, tm: 'past' },
  pastc: { w: 1, l: 'Past continuous passive: was / were being + pp', a: (p, v) => `${bePast(p)} ${v.g}`, ps: (p, v) => `${bePast(p)} being ${v.pp}`, tm: 'pastc' },
  pperf: { w: 1, l: 'Past perfect passive: had been + pp', a: (_p, v) => `had ${v.pp}`, ps: (_p, v) => `had been ${v.pp}`, tm: 'pperf' },
  will: { w: 2, l: 'Future passive: will be + pp', a: (_p, v) => `will ${v.b}`, ps: (_p, v) => `will be ${v.pp}`, tm: 'fut' },
  goingto: { w: 1, l: 'going to be + pp', a: (p, v) => `${bePres(p)} going to ${v.b}`, ps: (p, v) => `${bePres(p)} going to be ${v.pp}`, tm: 'fut' },
  modal: { w: 2, l: 'Modal passive: can / must / should / might be + pp', m: ['can', 'must', 'should', 'might'], a: (_p, v, m) => `${m} ${v.b}`, ps: (_p, v, m) => `${m} be ${v.pp}`, tm: 'fut' },
  haveto: { w: 1, l: 'have to be + pp (agrees with the new subject)', a: (p, v) => `${have(p)} to ${v.b}`, ps: (p, v) => `${have(p)} to be ${v.pp}`, tm: 'fut' },
  fperf: { w: 1, l: 'Future perfect passive: will have been + pp', a: (_p, v) => `will have ${v.pp}`, ps: (_p, v) => `will have been ${v.pp}`, tm: 'fperf', must: true },
  mperf: { w: 2, l: 'Modal perfect passive: must / should / might have been + pp', m: ['must', 'should', 'might', 'could'], a: (_p, v, m) => `${m} have ${v.pp}`, ps: (_p, v, m) => `${m} have been ${v.pp}`, tm: null },
};

const VAGUE: { a: string; p: Num; x?: string; only?: string }[] = [
  { a: 'someone', p: '3s', x: 'H' },
  { a: 'they', p: '3p' },
  { a: 'people', p: '3p', only: 'H' },
];

/** Forma de la oración subordinada de "People say that…". */
function clause(v: Verb, p: Num, form: string): string {
  const be = v.b === 'be';
  const s3 = p === '3s';
  switch (form) {
    case 'ps':
      return be ? (s3 ? 'is' : 'are') : s3 ? v.s : v.b;
    case 'pc':
      return `${bePres(p)} ${v.g}`;
    case 'past':
      return be ? bePast(p) : v.p;
    case 'pp':
      return `${have(p)} ${v.pp}`;
    case 'pastc':
      return `${bePast(p)} ${v.g}`;
    case 'pperf':
      return `had ${v.pp}`;
    default:
      return `${form} ${v.b}`; // will / would
  }
}

/** have (o get) en el tiempo de la frase original. */
function haveForm(k: HaveTense, p: Num, get: boolean): string {
  const s3 = p === '3s';
  switch (k) {
    case 'ps':
      return get ? (s3 ? 'gets' : 'get') : have(p);
    case 'pc':
      return `${bePres(p)} ${get ? 'getting' : 'having'}`;
    case 'past':
      return get ? 'got' : 'had';
    case 'pp':
      return `${have(p)} ${get ? 'got' : 'had'}`;
    case 'will':
      return `will ${get ? 'get' : 'have'}`;
    case 'goingto':
      return `${bePres(p)} going to ${get ? 'get' : 'have'}`;
  }
}

/* ---------- generador ---------- */

/** Crea el generador sobre un generador aleatorio (inyectable para los tests). */
export function createPvGen(rng: Rng = () => Math.random()) {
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

  function basic(): PvItem {
    const s = rnd(SC);
    const v = s.v;
    const o = rnd(s.o);
    let ks = (Object.keys(PT) as Tense[]).filter((k) => (/H/.test(s.f) ? k === 'ps' : k !== 'ps' || /h/.test(s.f)));
    if (/Q/.test(s.f)) ks = ['past'];
    else if (/P/.test(s.f)) ks = ks.filter((k) => ['past', 'pperf', 'pp', 'mperf'].includes(k));
    const tk = wpick(ks.map((k) => ({ k, w: PT[k].w }))).k;
    const tense = PT[tk];
    const m = tense.m
      ? rnd(tk === 'mperf' && /X/.test(s.f) ? tense.m.filter((x) => x !== 'should') : tense.m)
      : null;

    let agent: { a: string; p: Num };
    let vague: boolean;
    const vagues = VAGUE.filter(
      (x) => (!x.x || !new RegExp(x.x).test(s.f)) && (!x.only || new RegExp(x.only).test(s.f)),
    );
    const agents: Agent[] = Array.isArray(o[4]) ? o[4] : s.a;
    if (/v/.test(s.f) && (!agents.length || chance(0.5))) {
      agent = rnd(vagues);
      vague = true;
    } else {
      const a = rnd(agents);
      agent = { a: a[0], p: num(a[1]) };
      vague = false;
    }

    let tm: string | null = null;
    const skip = [...(SKIP_TIME[v.b] ?? []), ...(SKIP_TIME[o[0]] ?? [])];
    const times = tense.tm ? T1[tense.tm].filter((x) => !skip.includes(x)) : [];
    if (times.length && !/H/.test(s.f) && (tense.must || chance(0.6))) {
      tm = rnd(times);
      if (tm === 'every day' && o[3] === 'every day') tm = null;
    }
    if (tk === 'past' && /build|design/.test(v.b) && chance(0.5)) tm = 'in 2019';
    if (/Q/.test(s.f)) tm = chance(0.5) ? rnd(['in the 1950s', 'in the 19th century', 'over a hundred years ago']) : null;

    const subject = o[2] || o[0];
    const person = o[2] ? o[1] : num(o[1]);
    const active = `${cap(jn(agent.a, tense.a(agent.p, v, m), o[0], o[3], tm))}.`;
    const vp = tense.ps(person, v, m);
    const byAgent = vague ? sg('') : sg(`by ${agent.a}`, true);
    const segs = [sg(vp, true), sg(o[3] || ''), byAgent, sg(tm || '')];
    const alt = !vague && tm;
    const vps = [vp];
    if (BOTH_NUMBERS.includes(o[0])) vps.push(tense.ps(person === '3s' ? '3p' : '3s', v, m));
    const accepted = vps.flatMap((x) => {
      const lists = [[sg(x), sg(o[3] || ''), byAgent, sg(tm || '')]];
      if (!vague && tm) lists.push([sg(x), sg(o[3] || ''), sg(tm), sg(`by ${agent.a}`)]);
      if (tm === 'recently') {
        for (const y of [mid(x), x.replace(' been ', ' been recently ')]) lists.push([sg(y), sg(o[3] || ''), byAgent]);
      }
      return lists;
    });

    const rules = [tense.l, vague ? 'No agent after someone / they / people' : 'Keep the agent: by + who did it'];
    if (o[2]) {
      rules.push(o[3] ? 'Indirect object as subject (I was given / told…)' : 'Object pronoun becomes subject (me → I)');
    }
    return {
      ty: 'b',
      lab: 'Rewrite in the passive',
      d: active,
      frame: cap(subject),
      model: model(segs),
      parts: parts(segs),
      acc: expand(...accepted),
      rules,
      also: alt ? 'the time phrase before the agent' : '',
    };
  }

  function said(): PvItem {
    const sb = rnd(IS);
    const iv = rnd(IV.filter((x) => (!/h/.test(x.f) || sb[2]) && !(sb[3] && /w/.test(x.f))));
    let rv = rnd(RV);
    const state = /x/.test(iv.f);
    if (rv[0] === 'expect' && state) rv = RV[1];
    const agent = rnd(IA);
    const past = chance(0.4);
    type Rel = 'sim' | 'simc' | 'ant' | 'fut';
    const rel: Rel =
      rv[0] === 'expect' && !state
        ? 'fut'
        : rnd<Rel>(state ? ['sim', 'ant'] : /n/.test(iv.f) ? ['simc', 'ant'] : ['sim', 'simc', 'ant']);
    // El original sortea la forma de "ant" aunque luego no la use: hay que consumirlo igual.
    const forms: Record<Rel, string> = {
      sim: past ? 'past' : 'ps',
      simc: past ? 'pastc' : 'pc',
      ant: past ? 'pperf' : rnd(['past', 'pp']),
      fut: past ? 'would' : 'will',
    };
    const form = forms[rel];
    const active = `${cap(
      jn(agent[0], past ? rv[2] : agent[1] === '3s' ? rv[1] : rv[0], 'that', jn(sb[0], clause(iv.v, sb[1], form), iv.t)),
    )}.`;
    const be = past ? bePast(sb[1]) : bePres(sb[1]);
    const inf = {
      sim: `to ${iv.v.b}`,
      simc: `to be ${iv.v.g}`,
      ant: `to have ${iv.v.pp}`,
      fut: `to ${iv.v.b}`,
    }[rel];

    const rules: string[] = [];
    let frame: string;
    let segs: Seg[];
    if (chance(0.6)) {
      frame = `${cap(sb[0])} ${be} ${rv[2]}`;
      segs = [sg(inf, true), sg(iv.t)];
      rules.push('Personal passive: X is said / believed… + to-infinitive');
      rules.push(
        {
          sim: 'Same time → to + infinitive',
          simc: 'Ongoing action → to be + -ing',
          ant: 'Earlier action → to have + pp',
          fut: 'Future (expect) → to + infinitive',
        }[rel],
      );
    } else {
      frame = `It ${past ? 'was' : 'is'} ${rv[2]}`;
      segs = [sg('that'), sg(sb[0]), sg(clause(iv.v, sb[1], form)), sg(iv.t)];
      rules.push('Impersonal passive: It is said / believed… that + clause');
    }
    return {
      ty: 'i',
      lab: 'Rewrite in the passive',
      d: active,
      frame,
      model: model(segs),
      parts: parts(segs),
      acc: expand(segs),
      rules,
      also: '',
    };
  }

  function causative(): PvItem {
    const j = rnd(JOB);
    const ow = wpick(/s/.test(j.f) ? OW.filter((o) => o.p !== '3p') : OW);
    const ks = (Object.keys(CT) as HaveTense[]).filter((k) => k !== 'ps' || /h/.test(j.f));
    const k = rnd(ks);
    const times =
      k === 'ps' && /y/.test(j.f)
        ? ['once a year']
        : k === 'ps' && /m/.test(j.f)
          ? ['every month', 'every week']
        : /d/.test(j.f) && ['past', 'will', 'goingto'].includes(k)
          ? []
          : CT[k].tm;
    const tm = times.length && (k === 'ps' || chance(0.6)) ? rnd(times) : null;
    const act = k === 'ps' ? j.v.s : PT[k].a('3s', j.v, null);
    const active = `${cap(jn(j.a, act, ow.a, j.o, tm))}.`;
    const segs = [sg(haveForm(k, ow.p, false), true), sg(ow.r, !!ow.sw), sg(j.o), sg(j.v.pp, true), sg(tm || '')];
    const alt = [sg(haveForm(k, ow.p, true)), sg(ow.r), sg(j.o), sg(j.v.pp), sg(tm || '')];
    const accepted = [segs, alt];
    if (tm === 'recently') {
      for (const get of [false, true]) accepted.push([sg(mid(haveForm(k, ow.p, get))), sg(ow.r), sg(j.o), sg(j.v.pp)]);
    }
    const rules = ['Causative: have + object + pp', `have takes the tense (${CT[k].l}): ${haveForm(k, ow.p, false)}`];
    if (ow.sw) rules.push("Possessive follows the new subject (my sister's → her)");
    return {
      ty: 'c',
      lab: 'Rewrite with have + object + past participle',
      d: active,
      frame: cap(ow.s),
      model: model(segs),
      parts: parts(segs),
      acc: expand(...accepted),
      rules,
      also: `get instead of have (${haveForm(k, ow.p, true)})`,
    };
  }

  return function generate(n: number, types: readonly PvType[]): PvItem[] {
    const seen = new Set<string>();
    const out: PvItem[] = [];
    let guard = 0;
    while (out.length < n && guard++ < n * 60) {
      const t = rnd(types);
      const item = t === 'b' ? basic() : t === 'i' ? said() : causative();
      if (!seen.has(item.d + item.frame)) {
        seen.add(item.d + item.frame);
        out.push(item);
      }
    }
    return out;
  };
}

export const pvGen = createPvGen();

/* ---------- corrector ---------- */

const VAG = /^(someone|somebody|them|they|people|anyone|anybody)$/;

export function pvMatch(item: Pick<PvItem, 'frame' | 'acc'>, raw: string): PvMatch {
  const frame = norm(item.frame);
  let x = norm(raw);
  // Si se repite el principio dado, se quita.
  if (x.startsWith(`${frame} `)) x = norm(x.slice(frame.length + 1));
  if (item.acc.includes(x)) return { ok: true };
  // Un "by X" de más (hasta 4 palabras) no invalida la respuesta.
  const w = x.split(' ');
  for (let i = 0; i < w.length; i++) {
    if (w[i] !== 'by') continue;
    for (let n = 1; n <= 4 && i + n < w.length; n++) {
      const agent = w.slice(i + 1, i + 1 + n).join(' ');
      const rest = w.slice(0, i).concat(w.slice(i + 1 + n)).join(' ');
      if (item.acc.includes(rest)) return { ok: true, warn: VAG.test(agent) ? agent : null };
    }
  }
  return { ok: false };
}
