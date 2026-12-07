// Prueba de equivalencia: ejecuta referencia/lex.js y el port con la misma semilla
// y exige el mismo resultado y el mismo consumo de números aleatorios.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import * as port from './lex';
import { mulberry32, type Rng } from './rng';

const read = (f: string) => readFileSync(new URL(`../../referencia/${f}`, import.meta.url), 'utf8');
const plain = <V>(x: V): V => (x === undefined ? x : (JSON.parse(JSON.stringify(x)) as V));

let current: Rng = mulberry32(0);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let orig: any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let col: any;

beforeAll(() => {
  const context = vm.createContext({ window: {} as Record<string, unknown>, __random: () => current() });
  vm.runInContext('Math.random = () => __random()', context);
  vm.runInContext(read('lex.js'), context);
  vm.runInContext(read('col.js'), context);
  orig = context.window.__lex;
  col = context.window.__col;
});

/** Ejecuta las dos versiones desde la misma semilla y compara salida y estado del generador. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function same(seed: number, run: (lex: any) => unknown): void {
  const a = mulberry32(seed);
  current = a;
  const expected = plain(run(orig));
  const b = mulberry32(seed);
  const actual = plain(run(port.createLex(b)));
  expect(actual, `semilla ${seed}`).toEqual(expected);
  expect(b(), `consumo aleatorio, semilla ${seed}`).toBe(a());
}

const SPECS = ['h', 'w', 'o', 'ow', undefined, 'plastic:n,smoking:n,these chemicals:p', 'the cook:?', 'noise,traffic'];

/** Plantillas reales del artefacto más otras que cubren todo el lenguaje de plantillas. */
function corpus(): string[] {
  const out: string[] = [];
  for (const s of col.SH) {
    for (const c of ['a mistake', 'an effort', 'the housework', 'a [uniform|hour|one-off|honest answer|European tour|umbrella]']) {
      out.push(s.f.replace('{C}', c));
    }
  }
  for (const f of ['cl.js', 'gm.js']) {
    const raw = /const RAW=`([\s\S]*?)`/.exec(read(f))![1];
    for (const line of col.parse(raw)) {
      for (const item of line.items) {
        out.push(item.kind === 'f' ? item.text : `{S~have} {V3} ${item.text} for {X}`);
      }
    }
  }
  const nn = /const RAW=`([\s\S]*?)`/.exec(read('nn.js'))![1];
  for (const line of nn.trim().split('\n')) out.push(line.split('¦')[2]);
  out.push(
    '{S} {So} {s} {O} {P} {R} {X} {Xp} {Xs} {Xo} {N} {Np} {Ns} {No} {V0}',
    "{S~be} {S~have} {S~will} {S~isn't} {S~would} {s~have} {s~be} {s~will} {s~had} {Vs}",
    "{~be} {~was} {~don't} {~isn't} {~hasn't} {~wasn't} {~go} {~try} {~watch} {~play} {~can't stand} {~have decided} {V1}",
    '{T:habit} {T?:now} {T:past} {T?:fut} {T:recent} {V2} {C} {desconocido}',
    '[a|b [c|d [e|]]|] {V4} an [university|book|apple] , [just|] ”',
    '“{N} said {X} and {S} met {N} again{V0}”',
    '"{s} {~want} a hour ?',
  );
  return out;
}

describe('lex.ts frente a referencia/lex.js', () => {
  it('tiene los mismos datos', () => {
    expect(port.NM).toEqual(plain(orig.NM));
    expect(port.NF).toEqual(plain(orig.NF));
    expect(plain(port.NP)).toEqual(plain(orig.NP));
    expect(plain(port.ORG)).toEqual(plain(orig.ORG));
    expect(port.T).toEqual(plain(orig.T));
    expect(plain(port.PRON)).toEqual(plain(orig.PRON));
  });

  it('render genera las mismas frases con todas las plantillas', () => {
    const templates = corpus();
    expect(templates.length).toBeGreaterThan(500);
    templates.forEach((tpl, i) => {
      for (let k = 0; k < 12; k++) {
        same(i * 100 + k, (lex) => {
          const S = lex.subject(SPECS[k % SPECS.length]);
          const ctx: Record<string, unknown> = { S };
          const r = lex.render(tpl, ctx);
          return { r, ctx };
        });
      }
    });
  }, 60_000);

  it('render coincide con muchas semillas en las plantillas del lenguaje', () => {
    const templates = corpus().slice(-7);
    for (let seed = 0; seed < 2000; seed++) {
      same(seed, (lex) => templates.map((tpl) => lex.render(tpl, { S: lex.subject(SPECS[seed % SPECS.length]) })));
    }
  }, 60_000);

  it('person, subject, other, name y org coinciden', () => {
    const options = [undefined, { noYou: true }, { adult: true }, { not: ['1s', '3p'] }, { only: ['np'] }, { only: ['nada'] }];
    for (let seed = 0; seed < 3000; seed++) {
      same(seed, (lex) => {
        const P = lex.person(options[seed % options.length]);
        return [
          P,
          lex.subject(SPECS[seed % SPECS.length], options[(seed >> 3) % options.length]),
          lex.other(P),
          lex.name([P.d, 'Tom']),
          lex.org(),
        ];
      });
    }
  }, 60_000);

  it('alt y wpick coinciden', () => {
    const items = [{ id: 1 }, { id: 2, w: 5 }, { id: 3, w: 0.3 }, { id: 4, w: 0 }];
    for (let seed = 0; seed < 2000; seed++) {
      same(seed, (lex) => [lex.alt('[x|[y|z] w|] [1|2|3]'), lex.wpick(items), lex.rnd(items), lex.chance(0.5)]);
    }
  });

  it('wpick coincide en los bordes de los pesos', () => {
    const lists = [[{ id: 0, w: 0 }, { id: 1 }], [{ id: 0 }, { id: 1 }], [{ id: 0, w: 2 }, { id: 1, w: 0 }, { id: 2, w: 2 }]];
    for (const items of lists) {
      for (const value of [0, 0.25, 0.5, 0.75, 0.999999, 1]) {
        current = () => value;
        expect(port.createLex(() => value).wpick(items)).toEqual(plain(orig.wpick(items)));
      }
    }
  });

  it('sin generador inyectado consulta Math.random en cada llamada', () => {
    const lex = port.createLex();
    const spy = vi.spyOn(Math, 'random').mockReturnValue(0.9);
    expect(lex.rnd(['a', 'b'])).toBe('b');
    spy.mockRestore();
  });

  it('agree, fixArt y cap coinciden', () => {
    const verbs = ['be', 'was', 'have', 'do', 'go', "don't", "isn't", "wasn't", "hasn't", 'can', "can't", 'will', 'used', 'try', 'play', 'watch', 'fix', 'buzz', 'kiss', 'wash', 'echo', 'have decided', "don't mind", "can't stand"];
    for (const v of verbs) {
      for (const p of ['1s', '2', '3s', '1p', '3p']) expect(port.agree(v, p)).toBe(orig.agree(v, p));
    }
    const phrases = ['a apple', 'an book', 'a hour', 'an university', 'a one-off', 'an one', 'a European', 'A egg', 'An user', 'a umbrella', 'a unit', 'an honest man', 'a ukulele', 'a orange', 'an usual day', 'an euro', 'banana a idea'];
    for (const s of phrases) expect(port.fixArt(s)).toBe(orig.fixArt(s));
    for (const s of ['hello', '"hello', '“hello', "'tis", '‘a', '', ' x', '{V} x']) expect(port.cap(s)).toBe(orig.cap(s));
  });
});
