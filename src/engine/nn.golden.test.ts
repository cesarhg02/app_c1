// Prueba de equivalencia: ejecuta referencia/nn.js y el port con la misma semilla y exige
// las mismas frases, el mismo consumo de números aleatorios y los mismos registros guardados.
import vm from 'node:vm';
import { beforeAll, describe, expect, it } from 'vitest';
import { RULES } from '../data/nn';
import { nnReducer, options, reviewItems, startNn, toNnRecord, type NnState } from '../modules/nn/nnReducer';
import { shuffle } from '../modules/prepositions/testReducer';
import type { TestRecord } from '../storage/types';
import { BANK, createNnGen, type NnItem, type NnMode } from './nn';
import { readOriginal } from './referencia.testutil';
import { mulberry32, type Rng } from './rng';

const clone = <V>(x: V): V => JSON.parse(JSON.stringify(x)) as V;

let current: Rng = mulberry32(0);
let saved: TestRecord | null = null;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const nodes: Record<string, any> = {};
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let orig: any;

/** Elemento de DOM de mentira: lo justo para que nn.js se ejecute. */
const node = (id: string) =>
  (nodes[id] ??= {
    style: {},
    dataset: {},
    classList: { add() {} },
    children: [],
    hidden: false,
    setAttribute() {},
    animate() {},
    focus() {},
  });

beforeAll(() => {
  const shuffle = /^function shuffle\(a\).*$/m.exec(readOriginal('index.html'))![0];
  const context = vm.createContext({
    window: {} as Record<string, unknown>,
    document: { addEventListener() {} },
    performance: { now: () => 0 },
    requestAnimationFrame() {},
    setTimeout() {},
    __random: () => current(),
    __node: node,
    __save: (record: TestRecord) => (saved = clone(record)),
  });
  vm.runInContext('Math.random = () => __random()', context);
  vm.runInContext(
    `${shuffle}
     window.__c1 = { $: __node, esc: String, shuffle, fmtTime: String, saveTest: __save, show() {}, tests: () => [] };`,
    context,
  );
  vm.runInContext(readOriginal('lex.js'), context);
  vm.runInContext(readOriginal('nn.js'), context);
  orig = context.window.__nn;
});

describe('nn.ts frente a referencia/nn.js', () => {
  it('tiene el mismo banco', () => {
    expect(BANK).toEqual(clone(orig._bank));
    expect(BANK).toHaveLength(94);
  });

  it('tiene las mismas reglas', () => {
    const labels = new Set(clone(orig._bank as { r: keyof typeof RULES }[]).map((b) => b.r));
    expect([...labels].sort()).toEqual(Object.keys(RULES).sort());
    const source = readOriginal('nn.js');
    for (const rule of Object.values(RULES)) {
      for (const value of Object.values(rule)) expect(source).toContain(`'${value}'`);
    }
  });

  it.each(['pick', 'spot'] as const)('genera las mismas frases en modo %s', (mode) => {
    // 120 pasa del tamaño del banco: obliga a barajarlo más de una vez.
    for (const n of [10, 20, 30, 120]) {
      for (let seed = 0; seed < 600; seed++) {
        const a = mulberry32(seed);
        current = a;
        const expected = clone(orig._gen(n, mode));
        const b = mulberry32(seed);
        const actual = clone(createNnGen(b)(n, mode));
        expect(actual, `semilla ${seed}, ${n}`).toEqual(expected);
        expect(b(), `consumo aleatorio, semilla ${seed}`).toBe(a());
      }
    }
  }, 120_000);
});

describe('puntuación frente a referencia/nn.js', () => {
  const click = (id: string, selector: Record<string, string>) =>
    node(id).onclick({ target: { closest: () => ({ dataset: selector, disabled: false, classList: { add() {} } }) } });

  /** Empieza un test de 10 frases en las dos versiones. */
  function start(seed: number, mode: NnMode): NnState {
    current = mulberry32(seed);
    click('nnModes', { m: mode });
    click('nnSizes', { s: '10' });
    node('nnStart').onclick();
    const items: NnItem[] = createNnGen(mulberry32(seed))(10, mode);
    return startNn(mode, items, mode === 'pick' ? 'nnpick' : 'nnspot', 0);
  }

  /** Responde en las dos versiones con las mismas respuestas y compara el registro. */
  function play(seed: number, initial: NnState, answers: number, stop: boolean): NnState {
    const mode = initial.mode;
    const choose = mulberry32(seed + 1);
    let state = initial;
    saved = null;

    for (let i = 0; i < answers; i++) {
      const choices = options(mode, state.items[state.i]);
      const answer = choices[(choose() * choices.length) | 0];
      click('nnPick', { v: answer });
      state = nnReducer(state, { type: 'check', answer });
      if (stop && i === answers - 1) break;
      node('nnNext').onclick();
      state = nnReducer(state, { type: 'next' });
    }
    if (stop) node('nnQuit').onclick();

    const { id: _i, at: _a, ms: _m, ...expected } = saved!;
    const { id: _i2, at: _a2, ms: _m2, ...actual } = toNnRecord(state, !stop, 0);
    expect(actual, `semilla ${seed}`).toEqual(expected);
    return state;
  }

  it.each(['pick', 'spot'] as const)('un test completo guarda lo mismo (%s)', (mode) => {
    for (let seed = 0; seed < 300; seed++) play(seed, start(seed, mode), 10, false);
  });

  it.each(['pick', 'spot'] as const)('un test parado a medias guarda lo mismo (%s)', (mode) => {
    for (let seed = 0; seed < 100; seed++) play(seed, start(seed, mode), 1 + (seed % 9), true);
  });

  it.each(['pick', 'spot'] as const)('el repaso de falladas guarda lo mismo (%s)', (mode) => {
    let reviews = 0;
    for (let seed = 0; seed < 100; seed++) {
      const first = play(seed, start(seed, mode), 10, false);
      if (!first.fails.length) continue;
      current = mulberry32(seed + 7);
      node('nnRetry').onclick();
      const items = shuffle(reviewItems(first.fails), mulberry32(seed + 7));
      play(seed + 13, startNn(mode, items, 'nnreview', 0), items.length, false);
      expect(saved!.scope).toBe('nnreview');
      reviews++;
    }
    expect(reviews).toBeGreaterThan(50);
  });
});
