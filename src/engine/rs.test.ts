import { describe, expect, it } from 'vitest';
import { createRsGen, rsGen, rsMatch } from './rs';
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
