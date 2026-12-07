import { describe, expect, it } from 'vitest';
import { ALSO } from '../data/nn';
import { BANK, createNnGen, fit, plain, splitGap } from './nn';
import { mulberry32 } from './rng';

describe('generador de No / none / not', () => {
  it('pone mayúscula solo cuando el hueco abre la frase o una intervención', () => {
    expect(fit({ s: '__ news is good news.' }, 'no')).toBe('No');
    expect(fit({ s: '"__, thanks."' }, 'none')).toBe('None');
    expect(fit({ s: '"Any questions?" "__, thanks."' }, 'none')).toBe('None');
    expect(fit({ s: 'The sign said "__ entry".' }, 'no')).toBe('no');
    expect(fit({ s: '"Will it rain?" "I hope __."' }, 'not')).toBe('not');
    expect(plain({ s: '__ one came.' }, 'no')).toBe('No one came.');
    expect(plain({ s: 'I hope __.' })).toBe('I hope ____.');
    expect(splitGap({ s: 'I hope __.' })).toEqual(['I hope ', '.']);
  });

  it('cada frase generada tiene un solo hueco y ninguna plantilla sin rellenar', () => {
    const gen = createNnGen(mulberry32(1));
    for (let k = 0; k < 30; k++) {
      for (const item of gen(BANK.length, 'pick')) {
        expect(item.s.split('__'), item.s).toHaveLength(2);
        expect(item.s).not.toMatch(/[{}[\]|¦]/);
      }
    }
  });

  it('las respuestas alternativas apuntan a frases que se generan tal cual', () => {
    const sentences = new Set(createNnGen(mulberry32(6))(BANK.length, 'pick').map((x) => x.s));
    for (const s of Object.keys(ALSO)) expect(sentences).toContain(s);
  });

  it('no repite patrón hasta agotar el banco', () => {
    const items = createNnGen(mulberry32(2))(BANK.length, 'pick');
    expect(new Set(items.map((x) => x.id)).size).toBe(BANK.length);
  });

  it('deja fuera de Spot the mistake los patrones marcados con x', () => {
    const excluded = new Set(BANK.filter((b) => b.x).map((b) => b.id));
    expect(excluded.size).toBeGreaterThan(0);
    const items = createNnGen(mulberry32(3))(200, 'spot');
    expect(items.some((x) => excluded.has(x.id))).toBe(false);
  });

  it('en Spot muestra la correcta o la errónea, con cerca de un 30 % de correctas', () => {
    const items = createNnGen(mulberry32(4))(3000, 'spot');
    for (const x of items) {
      expect(x.shown).toBe(x.ok ? x.a : x.w);
      expect(x.w).not.toBe(x.a);
    }
    const share = items.filter((x) => x.ok).length / items.length;
    expect(share).toBeGreaterThan(0.27);
    expect(share).toBeLessThan(0.33);
  });

  it('en Fill the gap no marca ok ni shown', () => {
    for (const x of createNnGen(mulberry32(5))(30, 'pick')) {
      expect(x).not.toHaveProperty('ok');
      expect(x).not.toHaveProperty('shown');
    }
  });
});
