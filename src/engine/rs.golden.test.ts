// Prueba de equivalencia: ejecuta referencia/rs.js y el port con la misma semilla y exige
// las mismas frases, el mismo consumo de números aleatorios, la misma corrección y los
// mismos registros guardados.
import vm from 'node:vm';
import { beforeAll, describe, expect, it } from 'vitest';
import { NPX, TM, TYPES, type RsType } from '../data/rs';
import { shuffle } from '../modules/prepositions/testReducer';
import { reviewItems, rsReducer, startRs, toRsRecord, type RsState } from '../modules/rs/rsReducer';
import type { TestRecord } from '../storage/types';
import { readOriginal } from './referencia.testutil';
import { mulberry32, type Rng } from './rng';
import { createRsGen, rsMatch, SPK, SUBJ, TN, VB, type RsItem } from './rs';

const clone = <V>(x: V): V => JSON.parse(JSON.stringify(x)) as V;

let current: Rng = mulberry32(0);
let saved: TestRecord | null = null;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let orig: any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const nodes: Record<string, any> = {};
const node = (id: string) =>
  (nodes[id] ??= {
    value: '',
    style: {},
    classList: { add() {}, remove() {} },
    animate() {},
    focus() {},
    addEventListener() {},
    remove() {},
  });

// El shuffle del artefacto, que usa el repaso de falladas.
const shuffleSource =
  'function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}';

beforeAll(() => {
  const context = vm.createContext({
    window: {} as Record<string, unknown>,
    document: { addEventListener() {}, getElementById: node },
    performance: { now: () => 0 },
    requestAnimationFrame() {},
    setTimeout() {},
    __random: () => current(),
    __node: node,
    __save: (record: TestRecord) => (saved = clone(record)),
  });
  vm.runInContext('Math.random = () => __random()', context);
  vm.runInContext(
    `${shuffleSource}
     window.__c1 = { $: __node, esc: String, shuffle, fmtTime: String, saveTest: __save, show() {}, tests: () => [] };`,
    context,
  );
  vm.runInContext(readOriginal('lex.js'), context);
  // Solo para la prueba: se asoman las funciones internas.
  const source = readOriginal('rs.js').replace(
    'window.__rs={',
    'window.__rs={_gen:rsGen,_match:rsMatch,_begin:rsBegin,_tables:{VB,SUBJ,SPK,TM,TN,NPX,RST},',
  );
  vm.runInContext(source, context);
  orig = context.window.__rs;
});

const html = (parts: RsItem['parts']): string =>
  parts.map((runs) => runs.map((r) => (r.b ? `<b>${r.t}</b>` : r.t)).join('')).join(' ');

/** El elemento tal como lo genera el original. */
const asOriginal = ({ parts, ...item }: RsItem) => ({
  ...item,
  fh: item.ty === 's' ? `${item.frame} <i>(that)</i>` : item.frame,
  mh: html(parts),
});

const COMBOS: RsType[][] = [['s'], ['q'], ['c'], ['s', 'q'], ['s', 'c'], ['q', 'c'], ['s', 'q', 'c']];

describe('rs.ts frente a referencia/rs.js', () => {
  it('tiene las mismas tablas', () => {
    expect(clone({ VB, SPK, TM, NPX, RST: TYPES })).toEqual(
      clone((({ VB, SPK, TM, NPX, RST }) => ({ VB, SPK, TM, NPX, RST }))(orig._tables)),
    );
    expect(clone(SUBJ)).toEqual(clone(orig._tables.SUBJ));
    expect(Object.keys(TN)).toEqual(Object.keys(orig._tables.TN));
    for (const [key, tense] of Object.entries(TN)) {
      const other = orig._tables.TN[key];
      expect([tense.n, tense.to, tense.w]).toEqual([other.n, other.to, other.w]);
      for (const verb of VB) {
        expect([tense.ok(verb.f), tense.tm(verb.f)]).toEqual([other.ok(verb.f), other.tm(verb.f)]);
      }
    }
  });

  it.each(COMBOS)('genera las mismas frases (%s %s %s)', (...types: RsType[]) => {
    const seeds = types.length === 1 ? 1500 : 300;
    for (const n of [10, 20, 30]) {
      for (let seed = 0; seed < seeds; seed++) {
        const a = mulberry32(seed);
        current = a;
        const expected = clone(orig._gen(n, types));
        const b = mulberry32(seed);
        const actual = clone(createRsGen(b)(n, types).map(asOriginal));
        expect(actual, `semilla ${seed}, ${n}`).toEqual(expected);
        expect(b(), `consumo aleatorio, semilla ${seed}`).toBe(a());
      }
    }
  }, 240_000);
});

const DIGITS: [RegExp, string][] = [
  [/\btwo\b/g, '2'],
  [/\bthree\b/g, '3'],
  [/\bfour\b/g, '4'],
  [/\beight\b/g, '8'],
  [/\bnine\b/g, '9'],
];

const SPELLING: [RegExp, string][] = [
  [/organis/g, 'organiz'],
  [/apologis/g, 'apologiz'],
  [/practis/g, 'practic'],
  [/cancell/g, 'cancel'],
  [/neighbour/g, 'neighbor'],
  [/favour/g, 'favor'],
  [/centre/g, 'center'],
  [/programme/g, 'program'],
  [/learned/g, 'learnt'],
  [/\bgot\b/g, 'gotten'],
  [/\bmum\b/g, 'mom'],
];

const replaceAll = (s: string, list: [RegExp, string][]): string => list.reduce((x, [a, b]) => x.replace(a, b), s);

const TIME_END =
  / (that day|that week|that month|that year|that night|that evening|that weekend|that morning|the next day|the following day|the day after|the day before|the previous day|two days later|in two days' time|the following week|the week after|the next week|the week before|the previous week|the following year|the following month|then|at that moment|at that time|at the time|recently|lately|for a while|later|every day|on Fridays|twice a week|every weekend|every morning|once a month|at eight o'clock|when I called)$/;

/** Respuestas de prueba, buenas y malas, para una frase. */
function answers(item: RsItem, other: RsItem): string[] {
  const m = item.model;
  const words = m.split(' ');
  const time = TIME_END.exec(m)?.[1] ?? '';
  const noTime = m.replace(TIME_END, '');
  const first = m.replace(/^(if|whether|why|when|how long|how often) /, '');
  return [
    ...item.acc,
    m,
    `${item.frame} ${m}.`,
    `  ${m.toUpperCase()} !`,
    `that ${m}`,
    `That ${m}`,
    `${item.frame} that ${m}`,
    `${item.frame.replace(' told me', ' said')} that ${m}`,
    m.replace(/ not /g, "n't ").replace(/\bhave\b/g, "'ve").replace(/\bwill\b/g, "'ll"),
    m.replace(/ (had|would) /, "'d "),
    m.replace(/ (had|would) /, '’d '),
    m.replace(/'/g, '’'),
    m.replace(/\bwould\b/, 'will'),
    m.replace(/\bcould\b/, 'can'),
    m.replace(/\bcould\b/, 'would be able to'),
    m.replace(/\bmight\b/, 'may'),
    m.replace(/\bhad to\b/, 'would have to'),
    m.replace(/\bhad to\b/, 'has to'),
    m.replace(/\bshould\b/, 'ought to'),
    m.replace(/\bwas\b/, 'is'),
    m.replace(/\bwere\b/, 'are'),
    m.replace(/\bhad\b/, 'has'),
    m.replace(/\b(had|would)\b/, ''),
    m.replace(/^if /, 'whether '),
    m.replace(/^if /, 'whether or not '),
    `${m} or not`,
    m.replace(/^(if|whether) /, ''),
    first,
    m.replace(/^not to /, 'to not '),
    m.replace(/^(not )?to /, 'I should '),
    `${m} please`,
    noTime,
    `${time} ${noTime}`,
    `${noTime} a day later`,
    `${noTime} two days after`,
    `${noTime} 2 days later`,
    `${noTime} on that day`,
    `${noTime} at that point`,
    m.replace(/\brecently\b/, '').replace(/\bhad\b/, 'had recently'),
    m.replace(/\blately\b/, '').replace(/\bhad\b/, 'had lately'),
    m.replace(/\brecently\b/, '').replace(/\bbeen\b/, 'been recently'),
    m.replace(/ had to\b/, "'d to"),
    `that ${noTime}`,
    `${time} that ${noTime}`,
    replaceAll(m, DIGITS),
    replaceAll(m, SPELLING),
    m.replace(/how it works/, 'how it worked'),
    m.replace(/\bthere\b/, 'here'),
    m.replace(/\bthat\b/, 'this'),
    m.replace(/\bthat\b/, 'the'),
    m.replace(/\bthe\b/, ''),
    words.slice(0, -1).join(' '),
    words.slice(1).join(' '),
    other.model,
    'that',
    '...',
  ];
}

describe('corrección frente a referencia/rs.js', () => {
  it('marca igual cada respuesta', () => {
    let checked = 0;
    for (let seed = 0; seed < 400; seed++) {
      const items = createRsGen(mulberry32(seed))(10, ['s', 'q', 'c']);
      items.forEach((item, i) => {
        for (const answer of answers(item, items[(i + 1) % items.length])) {
          expect(rsMatch(item, answer), `${item.d} → ${answer}`).toEqual(orig._match(item, answer));
          checked++;
        }
      });
    }
    expect(checked).toBeGreaterThan(50_000);
  }, 120_000);
});

describe('puntuación frente a referencia/rs.js', () => {
  /** Empieza un test de 10 frases en las dos versiones. */
  function start(seed: number): RsState {
    current = mulberry32(seed);
    orig._begin(orig._gen(10, ['s', 'q', 'c']), 'rsset');
    return startRs(createRsGen(mulberry32(seed))(10, ['s', 'q', 'c']), 'rsset', 0);
  }

  /** Responde en las dos versiones con las mismas respuestas y compara el registro. */
  function play(seed: number, initial: RsState, count: number, stop: boolean): RsState {
    const choose = mulberry32(seed + 1);
    let state = initial;
    saved = null;

    for (let i = 0; i < count; i++) {
      const item = state.items[state.i];
      const roll = choose();
      const pass = roll < 0.15;
      const answer = roll < 0.3 ? '' : roll < 0.7 ? `${item.model} ` : 'no idea';
      // Una respuesta vacía no cuenta: después se escribe otra.
      for (const [text, skip] of answer || pass ? [[answer, pass] as const] : [['  ', false] as const, ['no', false] as const]) {
        node('rsIn').value = text;
        node(skip ? 'rsPass' : 'rsCheck').onclick();
        state = rsReducer(state, { type: 'check', answer: text, pass: skip });
      }
      if (stop && i === count - 1) break;
      node('rsNext').onclick();
      state = rsReducer(state, { type: 'next' });
    }
    if (stop) node('rsQuit').onclick();

    const { id: _i, at: _a, ms: _m, ...expected } = saved!;
    const { id: _i2, at: _a2, ms: _m2, ...actual } = toRsRecord(state, !stop, 0);
    expect(clone(actual), `semilla ${seed}`).toEqual(expected);
    return state;
  }

  it('un test completo guarda lo mismo', () => {
    for (let seed = 0; seed < 300; seed++) play(seed, start(seed), 10, false);
  });

  it('un test parado a medias guarda lo mismo', () => {
    for (let seed = 0; seed < 100; seed++) play(seed, start(seed), 1 + (seed % 9), true);
  });

  it('el repaso de falladas guarda lo mismo', () => {
    let reviews = 0;
    for (let seed = 0; seed < 100; seed++) {
      const first = play(seed, start(seed), 10, false);
      if (!first.fails.length) continue;
      current = mulberry32(seed + 7);
      node('rsRetry').onclick();
      const items = shuffle(reviewItems(first.fails), mulberry32(seed + 7));
      play(seed + 13, startRs(items, 'rsreview', 0), items.length, false);
      expect(saved!.scope).toBe('rsreview');
      reviews++;
    }
    expect(reviews).toBeGreaterThan(50);
  });
});
