import { describe, expect, it } from 'vitest';
import { readSelection, writeSelection } from './selection';

const keys = ['v', 'n', 'a'] as const;

describe('selección recordada', () => {
  it('guarda lo marcado y lo recupera', () => {
    const text = writeSelection({ v: true, n: false, a: true });
    expect(text).toBe('v,a');
    expect(readSelection(text, keys)).toEqual({ v: true, n: false, a: true });
  });

  it('sin nada útil devuelve null', () => {
    for (const value of [null, '', 'x,y']) expect(readSelection(value, keys)).toBeNull();
  });
});
