import { afterEach, describe, expect, it, vi } from 'vitest';
import { animate, reducedMotion, slideIn } from './motion';

const prefers = (reduce: boolean) =>
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: reduce && query === '(prefers-reduced-motion: reduce)' }));
const element = () => {
  const run = vi.fn(() => ({}) as Animation);
  return { run, el: { animate: run } as unknown as Element };
};

afterEach(() => vi.unstubAllGlobals());

describe('motion', () => {
  it('anima si no se ha pedido reducir movimiento', () => {
    prefers(false);
    const { el, run } = element();
    expect(animate(el, [{ opacity: 0 }], { duration: 100 })).not.toBeNull();
    expect(run).toHaveBeenCalledWith([{ opacity: 0 }], { duration: 100 });
  });

  it('con «reducir movimiento» no anima', () => {
    prefers(true);
    const { el, run } = element();
    expect(reducedMotion()).toBe(true);
    expect(animate(el, [{ opacity: 0 }], { duration: 100 })).toBeNull();
    expect(slideIn(el)).toBeNull();
    expect(run).not.toHaveBeenCalled();
  });

  it('sin matchMedia o sin elemento no falla', () => {
    vi.stubGlobal('matchMedia', undefined);
    expect(reducedMotion()).toBe(false);
    expect(animate(null, [], {})).toBeNull();
  });

  it('nadie anima por su cuenta fuera de motion.ts', () => {
    const sources = import.meta.glob<string>(['../**/*.{ts,tsx}', '!../**/*.test.ts', '!./motion.ts'], { query: '?raw', import: 'default', eager: true });
    expect(Object.keys(sources).length).toBeGreaterThan(50);
    for (const [path, code] of Object.entries(sources)) {
      expect(code, path).not.toMatch(/\.animate\(/);
      // Quien dibuje fotograma a fotograma tiene que mirar antes «reducir movimiento».
      if (code.includes('requestAnimationFrame(')) expect(code, path).toContain('reducedMotion()');
    }
  });
});
