import { describe, expect, it } from 'vitest';
import { isLoadFailure } from './Loading';

describe('fallo al cargar un trozo de código', () => {
  it('reconoce los mensajes de los navegadores', () => {
    for (const message of [
      'Failed to fetch dynamically imported module: https://x/assets/NnView.js', // Chrome
      'error loading dynamically imported module', // Firefox
      'Importing a module script failed.', // Safari
    ]) expect(isLoadFailure(new Error(message))).toBe(true);
    const named = new Error('x');
    named.name = 'ChunkLoadError';
    expect(isLoadFailure(named)).toBe(true);
  });

  it('un error de la propia pantalla no se disfraza de fallo de carga', () => {
    expect(isLoadFailure(new TypeError("Cannot read properties of undefined (reading 'map')"))).toBe(false);
    expect(isLoadFailure('texto')).toBe(false);
    expect(isLoadFailure(null)).toBe(false);
  });
});
