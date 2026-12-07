// Prueba de equivalencia: ejecuta referencia/col.js (sobre lex.js) y el port con la misma
// semilla y exige las mismas frases y el mismo consumo de números aleatorios.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { beforeAll, describe, expect, it } from 'vitest';
import { CL_RAW, GM_RAW } from '../data/collocations';
import { createCol, parse, SH, type VerbSelection } from './col';
import { createLex } from './lex';
import { mulberry32, type Rng } from './rng';

const read = (f: string) =>
  readFileSync(new URL(`../../referencia/${f}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const plain = <V>(x: V): V => (x === undefined ? x : (JSON.parse(JSON.stringify(x)) as V));

let current: Rng = mulberry32(0);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let orig: any;

beforeAll(() => {
  const context = vm.createContext({ window: {} as Record<string, unknown>, __random: () => current() });
  vm.runInContext('Math.random = () => __random()', context);
  vm.runInContext(read('lex.js'), context);
  vm.runInContext(read('col.js'), context);
  orig = context.window.__col;
});

const rawOf = (f: string) => /const RAW=`([\s\S]*?)`/.exec(read(f))![1];
const vfOf = (f: string) =>
  vm.runInNewContext(`(${/const VF=(\{.*?\});/.exec(read(f))![1]})`) as Record<string, string[]>;

const MODULES = [
  { file: 'cl.js', raw: CL_RAW, collocations: 77 },
  { file: 'gm.js', raw: GM_RAW, collocations: 66 },
];

/** Todas las selecciones de verbos con al menos uno activado. */
function selections(verbs: string[]): VerbSelection[] {
  return Array.from({ length: 2 ** verbs.length - 1 }, (_, m) =>
    Object.fromEntries(verbs.map((v, i) => [v, Boolean(((m + 1) >> i) & 1)])),
  );
}

describe('col.ts frente a referencia/col.js', () => {
  it('tiene las mismas formas de frase', () => {
    expect(plain(SH)).toEqual(plain(orig.SH));
  });

  describe.each(MODULES)('$file', ({ file, raw, collocations }) => {
    const vf = vfOf(file);
    const sets = selections(Object.keys(vf));

    const both = (seed: number) => {
      const a = mulberry32(seed);
      const b = mulberry32(seed);
      current = a;
      return { a, b, original: orig.make(rawOf(file), vf), port: createCol(createLex(b)).make(raw, vf) };
    };

    it('los datos son idénticos al original', () => {
      expect(raw).toBe(rawOf(file));
      expect(plain(parse(raw))).toEqual(plain(orig.parse(rawOf(file))));
      expect(new Set(parse(raw).map((t) => t.lab)).size).toBe(collocations);
    });

    it('one() genera la misma frase y consume lo mismo', () => {
      const a = mulberry32(1);
      const b = mulberry32(1);
      const original = orig.make(rawOf(file), vf);
      const port = createCol(createLex(b)).make(raw, vf);
      current = a;
      for (let i = 0; i < 60_000; i++) {
        const verbs = sets[i % sets.length];
        const expected = plain(original.one(verbs));
        const actual = plain(port.one(verbs));
        expect(actual, `frase ${i}`).toEqual(expected);
        expect(b(), `consumo aleatorio, frase ${i}`).toBe(a());
      }
    }, 120_000);

    it('gen() genera los mismos tests y consume lo mismo', () => {
      for (let seed = 0; seed < 600; seed++) {
        const { a, b, original, port } = both(seed);
        const n = [10, 20, 30][seed % 3];
        const verbs = sets[(seed >> 2) % sets.length];
        const expected = plain(original.gen(n, verbs));
        const actual = plain(port.gen(n, verbs));
        expect(actual, `semilla ${seed}`).toEqual(expected);
        expect(b(), `consumo aleatorio, semilla ${seed}`).toBe(a());
      }
    }, 120_000);
  });
});
