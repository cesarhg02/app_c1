// Prueba de equivalencia: ejecuta referencia/pv.js y el port con la misma semilla y exige
// las mismas frases, el mismo consumo de números aleatorios, la misma corrección y los
// mismos registros guardados.
import vm from 'node:vm';
import { beforeAll, describe, expect, it } from 'vitest';
import { TYPES, type PvType } from '../data/pv';
import { pvReducer, reviewItems, startPv, toPvRecord, type PvState } from '../modules/pv/pvReducer';
import { shuffle } from '../modules/prepositions/testReducer';
import type { TestRecord } from '../storage/types';
import { createPvGen, IV, JOB, OW, pvMatch, SC, type PvItem } from './pv';
import { readOriginal } from './referencia.testutil';
import { mulberry32, type Rng } from './rng';

const clone = <V>(x: V): V => JSON.parse(JSON.stringify(x)) as V;

let current: Rng = mulberry32(0);
let saved: TestRecord | null = null;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const nodes: Record<string, any> = {};
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let orig: any;

/** Elemento de DOM de mentira: lo justo para que pv.js se ejecute. */
const node = (id: string) =>
  (nodes[id] ??= {
    style: {},
    dataset: {},
    value: '',
    hidden: false,
    addEventListener() {},
    setAttribute() {},
    animate() {},
    focus() {},
  });

beforeAll(() => {
  const shuffleSource = /^function shuffle\(a\).*$/m.exec(readOriginal('index.html'))![0];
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
  const source = readOriginal('pv.js').replace(
    'window.__pv={',
    'window.__pv={_gen:rsGen,_match:rsMatch,_begin:rsBegin,_tables:{SC,IV,JOB,OW,RST},',
  );
  vm.runInContext(source, context);
  orig = context.window.__pv;
});

/** El elemento tal como lo genera el original. */
const asOriginal = ({ parts, ...item }: PvItem) => ({
  ...item,
  fh: item.frame,
  mh: parts.map((p) => (p.b ? `<b>${p.t}</b>` : p.t)).join(' '),
});

const COMBOS: PvType[][] = [['b'], ['i'], ['c'], ['b', 'i'], ['b', 'c'], ['i', 'c'], ['b', 'i', 'c']];

describe('pv.ts frente a referencia/pv.js', () => {
  it('tiene las mismas tablas', () => {
    expect(clone({ SC, IV, JOB, OW, RST: TYPES })).toEqual(clone(orig._tables));
  });

  it.each(COMBOS)('genera las mismas frases (%s %s %s)', (...types: PvType[]) => {
    const seeds = types.length === 1 ? 1500 : 300;
    for (const n of [10, 20, 30]) {
      for (let seed = 0; seed < seeds; seed++) {
        const a = mulberry32(seed);
        current = a;
        const expected = clone(orig._gen(n, types));
        const b = mulberry32(seed);
        const actual = clone(createPvGen(b)(n, types).map(asOriginal));
        expect(actual, `semilla ${seed}, ${n}`).toEqual(expected);
        expect(b(), `consumo aleatorio, semilla ${seed}`).toBe(a());
      }
    }
  }, 120_000);
});

/** Respuestas de prueba, buenas y malas, para una frase. */
function answers(item: PvItem, other: PvItem): string[] {
  const m = item.model;
  const words = m.split(' ');
  return [
    ...item.acc,
    m,
    `${item.frame} ${m}.`,
    `  ${m.toUpperCase()} !`,
    `that ${m}`,
    `${item.frame} that ${m}`,
    m.replace(/ not /g, "n't ").replace(/\bhave\b/g, "'ve").replace(/\bwill\b/g, "'ll"),
    m.replace(/\bhas been\b/g, "'s been").replace(/\bgot\b/g, 'gotten'),
    m.replace(/'/g, '’'),
    m.replace(/\b(has|have|had)\b/, 'got'),
    m.replace(/\bby .*$/, ''),
    m.replace(/\b(was|is)\b/, 'were'),
    m.replace(/\brecently\b/, '').replace(/\b(has|have)\b/, '$1 recently'),
    m.replace(/\btwo\b/g, '2').replace(/\beight\b/g, '8'),
    m.replace(/\bwas\b/, 'were'),
    m.replace(/\bwere\b/, 'was'),
    m.replace(/\bhas\b/, 'have'),
    m.replace(/\bhave\b/, 'has'),
    m.replace(/\bis\b/, 'are'),
    m.replace(/\bare\b/, 'is'),
    m.replace(/\ba hundred\b/, '100').replace(/\ba million\b/, '1 million').replace(/\b19th\b/, 'nineteenth'),
    m.replace(/\bsix\b/g, '6').replace(/\bseven\b/g, '7').replace(/\bten\b/g, '10'),
    m.replace(/\brecently\b/, '').replace(/\bbeen\b/, 'been recently'),
    `${m} by someone`,
    `${m} by people`,
    `${m} by them`,
    `${m} by the police`,
    `${m} by a very old man`,
    `${m} by a very old famous man`,
    `by anybody ${m}`,
    [...words.slice(0, 2), 'by somebody', ...words.slice(2)].join(' '),
    words.slice(0, -1).join(' '),
    words.slice(1).join(' '),
    other.model,
    'by',
    '...',
  ];
}

describe('corrección frente a referencia/pv.js', () => {
  it('marca igual cada respuesta', () => {
    let checked = 0;
    for (let seed = 0; seed < 400; seed++) {
      const items = createPvGen(mulberry32(seed))(10, ['b', 'i', 'c']);
      items.forEach((item, i) => {
        for (const answer of answers(item, items[(i + 1) % items.length])) {
          expect(pvMatch(item, answer), `${item.d} → ${answer}`).toEqual(clone(orig._match(item, answer)));
          checked++;
        }
      });
    }
    expect(checked).toBeGreaterThan(50_000);
  }, 120_000);
});

describe('puntuación frente a referencia/pv.js', () => {
  /** Empieza un test de 10 frases en las dos versiones. */
  function start(seed: number): PvState {
    current = mulberry32(seed);
    orig._begin(orig._gen(10, ['b', 'i', 'c']), 'pvset');
    return startPv(createPvGen(mulberry32(seed))(10, ['b', 'i', 'c']), 'pvset', 0);
  }

  /** Responde en las dos versiones con las mismas respuestas y compara el registro. */
  function play(seed: number, initial: PvState, count: number, stop: boolean): PvState {
    const choose = mulberry32(seed + 1);
    let state = initial;
    saved = null;

    for (let i = 0; i < count; i++) {
      const item = state.items[state.i];
      const roll = choose();
      const pass = roll < 0.15;
      const answer = roll < 0.3 ? '' : roll < 0.65 ? `${item.model} ` : roll < 0.8 ? `${item.model} by people` : 'no idea';
      // Una respuesta vacía no cuenta: después se escribe otra.
      for (const [text, skip] of answer || pass ? [[answer, pass] as const] : [['  ', false] as const, ['no', false] as const]) {
        node('pvIn').value = text;
        node(skip ? 'pvPass' : 'pvCheck').onclick();
        state = pvReducer(state, { type: 'check', answer: text, pass: skip });
      }
      if (stop && i === count - 1) break;
      node('pvNext').onclick();
      state = pvReducer(state, { type: 'next' });
    }
    if (stop) node('pvQuit').onclick();

    const { id: _i, at: _a, ms: _m, ...expected } = saved!;
    const { id: _i2, at: _a2, ms: _m2, ...actual } = toPvRecord(state, !stop, 0);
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
      node('pvRetry').onclick();
      const items = shuffle(reviewItems(first.fails), mulberry32(seed + 7));
      play(seed + 13, startPv(items, 'pvreview', 0), items.length, false);
      expect(saved!.scope).toBe('pvreview');
      reviews++;
    }
    expect(reviews).toBeGreaterThan(50);
  });
});
