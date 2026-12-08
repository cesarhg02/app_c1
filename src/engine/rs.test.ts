import { describe, expect, it } from 'vitest';
import { createRsGen, rsGen, rsMatch, type RsItem } from './rs';
import { mulberry32 } from './rng';

const generated = (type: 's' | 'q' | 'c', seed: number, n = 1) => createRsGen(mulberry32(seed))(n, [type]);

describe('rsMatch', () => {
  it('accepts the model answer for a generated statement', () => {
    const item = generated('s', 1)[0];
    expect(item).toBeDefined();
    expect(rsMatch(item, item.acc[0])).toBe(true);
  });

  it('accepts the frame before the answer', () => {
    const item = generated('s', 2)[0];
    expect(rsMatch(item, `${item.frame} ${item.acc[0]}`)).toBe(true);
  });

  it('accepts that before a statement', () => {
    const item = generated('s', 3)[0];
    expect(rsMatch(item, `that ${item.acc[0]}`)).toBe(true);
  });

  it('accepts if or whether for a generated yes/no question', () => {
    const item = Array.from({ length: 60 }, (_, seed) => generated('q', seed + 10)[0])
      .find((candidate) => candidate && /^(if|whether)\b/.test(candidate.model));
    expect(item).toBeDefined();
    expect(rsMatch(item!, item!.acc[0])).toBe(true);
  });

  it('rejects an empty or nonsensical answer', () => {
    const item = generated('s', 4)[0];
    expect(rsMatch(item, '')).toBe(false);
    expect(rsMatch(item, 'banana toaster')).toBe(false);
  });
});

describe('rsGen', () => {
  it('returns distinct sentences only from the selected types', () => {
    const items = rsGen(20, ['q', 'c']);
    expect(items).toHaveLength(20);
    expect(new Set(items.map((item) => item.d)).size).toBe(items.length);
    expect(items.every((item) => item.ty === 'q' || item.ty === 'c')).toBe(true);
  });
});

describe('corrección aprobada por César', () => {
  const pool = createRsGen(mulberry32(7))(8000, ['s', 'q', 'c']);
  const find = (test: (item: RsItem) => boolean): RsItem => {
    const item = pool.find(test);
    expect(item, String(test)).toBeDefined();
    return item!;
  };
  /** La frase en estilo directo acaba con esa expresión. */
  const says = (item: RsItem, end: string): boolean => item.d.replace(/[.?]”$/, '').endsWith(` ${end}`);

  /** El modelo con un cambio debe valer, o no valer. */
  const check = (item: RsItem, ok: boolean, from: string | RegExp, to: string) => {
    const answer = item.model.replace(from, to);
    expect(answer, item.model).not.toBe(item.model);
    expect(rsMatch(item, answer), `${item.d} → ${answer}`).toBe(ok);
  };

  it('A1: cifras', () => {
    check(find((i) => i.model.includes('three weeks before')), true, 'three', '3');
    check(find((i) => i.model.includes('two days later')), true, 'two', '2');
    check(find((i) => i.model.includes("eight o'clock")), true, 'eight', '8');
    check(find((i) => i.model.includes('for four')), true, 'four', '4');
  });

  it('A2: grafía americana', () => {
    const pairs: [RegExp, string][] = [
      [/organis/, 'organiz'],
      [/apologis/, 'apologiz'],
      [/practis/, 'practic'],
      [/cancell(?=ed|ing)/, 'cancel'],
      [/neighbour/, 'neighbor'],
      [/centre/, 'center'],
      [/\bmum\b/, 'mom'],
    ];
    for (const [uk, us] of pairs) check(find((i) => uk.test(i.model)), true, uk, us);
  });

  it('A4: recently y lately en medio', () => {
    for (const adverb of ['recently', 'lately']) {
      const item = find((i) => i.ty === 's' && i.model.includes(' had been ') && i.model.endsWith(` ${adverb}`));
      const rest = item.model.slice(0, -adverb.length - 1);
      for (const answer of [rest.replace('had been', `had ${adverb} been`), rest.replace('had been', `had been ${adverb}`)]) {
        expect(rsMatch(item, answer), answer).toBe(true);
      }
    }
  });

  it('A5: el tiempo delante, solo en afirmaciones y sin then', () => {
    const item = find((i) => i.ty === 's' && says(i, 'tomorrow') && !says(i, 'after tomorrow'));
    const rest = item.model.replace(' the next day', '');
    expect(rsMatch(item, `the next day ${rest}`)).toBe(true);
    expect(rsMatch(item, `${item.frame} that the following day ${rest}`)).toBe(true);
    const now = find((i) => i.ty === 's' && says(i, 'now'));
    expect(rsMatch(now, `then ${now.model.replace(/ then$/, '')}`)).toBe(false);
    const question = find((i) => i.ty === 'q' && says(i, 'tomorrow') && !says(i, 'after tomorrow'));
    expect(rsMatch(question, `the next day ${question.model.replace(' the next day', '')}`)).toBe(false);
  });

  it('A6: would have to cuando la obligación es futura', () => {
    const must = (i: RsItem) => /^(must|have to) /.test(i.rules[0]) && i.model.includes(' had to ');
    check(find((i) => must(i) && says(i, 'tomorrow')), true, 'had to', 'would have to');
    // Sin expresión de tiempo la obligación puede ser presente: sigue siendo "had to".
    const noTime = (i: RsItem) => must(i) && !/(tonight|tomorrow|next |later|this weekend)/.test(i.d);
    check(find(noTime), false, 'had to', 'would have to');
  });

  it('A8: a day later', () => {
    const item = find((i) => says(i, 'tomorrow') && !says(i, 'after tomorrow'));
    check(item, true, 'the next day', 'a day later');
    expect(item.also).toContain('a day later');
  });

  it('A9: how it worked', () => {
    check(find((i) => i.model.includes('how it works')), true, 'how it works', 'how it worked');
  });

  it('C: that solo en afirmaciones', () => {
    const cases: ((i: RsItem) => boolean)[] = [
      (i) => i.model.startsWith('if '),
      (i) => i.model.startsWith('why '),
      (i) => i.ty === 'c',
    ];
    for (const test of cases) {
      const item = find(test);
      expect(rsMatch(item, `that ${item.model}`), item.model).toBe(false);
      expect(rsMatch(item, `${item.frame} that ${item.model}`), item.model).toBe(false);
      expect(rsMatch(item, `${item.frame} ${item.model}`), item.model).toBe(true);
    }
  });

  it("C: 'd to no vale como had to", () => {
    check(find((i) => /^(he|she) had to /.test(i.model)), false, ' had to', "'d to");
    check(find((i) => /^(he|she) had (?!to )/.test(i.model)), true, ' had ', "'d ");
  });

  it('lo no aprobado sigue contando como fallo', () => {
    check(find((i) => i.model.includes('had learned')), false, 'learned', 'learnt');
    check(find((i) => i.model.includes('had got a')), false, 'had got', 'had gotten');
    check(find((i) => /^(he|she) could /.test(i.model)), false, 'could', 'would be able to');
    const yesNo = find((i) => i.model.startsWith('if '));
    expect(rsMatch(yesNo, `${yesNo.model} or not`)).toBe(false);
    check(find((i) => i.ty === 's' && / would (?!have)/.test(i.model)), false, ' would ', ' will ');
  });
});
