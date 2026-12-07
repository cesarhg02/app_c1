import { describe, expect, it } from 'vitest';
import { agree, cap, createLex, fixArt, mk, PRON, sameRef, s3 } from './lex';
import { mulberry32 } from './rng';

const lex = (seed: number) => createLex(mulberry32(seed));

describe('funciones léxicas', () => {
  it('forma la tercera persona singular, incluidos casos irregulares', () => {
    expect(['have', 'be', 'do', 'go', 'try', 'play', 'watch', 'fix', 'buzz'].map(s3)).toEqual([
      'has', 'is', 'does', 'goes', 'tries', 'plays', 'watches', 'fixes', 'buzzes',
    ]);
  });

  it('concorda verbos simples, compuestos y modales', () => {
    expect(['be', 'was', "don't", "isn't", "wasn't", "hasn't", 'go', 'have decided', "can't stand", 'will go']
      .map((v) => agree(v, '3s'))).toEqual(['is', 'was', "doesn't", "isn't", "wasn't", "hasn't", 'goes', 'has decided', "can't stand", 'will go']);
    expect(['be', 'was', "don't", "isn't", "wasn't", "hasn't", 'have decided'].map((v) => agree(v, '1s')))
      .toEqual(['am', 'was', "don't", 'am not', "wasn't", "haven't", 'have decided']);
    expect(['can', "can't", 'will', 'would', 'must', 'should', 'might', 'could', "won't", 'used']
      .map((v) => agree(v, '3s'))).toEqual(['can', "can't", 'will', 'would', 'must', 'should', 'might', 'could', "won't", 'used']);
  });

  it('ajusta artículos y capitaliza conservando comillas iniciales', () => {
    expect(['a apple', 'an book', 'a hour', 'an university', 'a one-off', 'an honest answer'].map(fixArt))
      .toEqual(['an apple', 'a book', 'an hour', 'a university', 'a one-off', 'an honest answer']);
    expect(cap('"hello')).toBe('"Hello');
    expect(cap('already')).toBe('Already');
  });

  it('compara referencias por identidad textual y persona gramatical', () => {
    expect(sameRef(mk('Alex', 'm', 'name'), mk('Alex', 'f', 'name'))).toBe(true);
    expect(sameRef(PRON.I, mk('me', 'm', 'name', { p: '1s' }))).toBe(true);
    expect(sameRef(PRON.he, PRON.she)).toBe(false);
    expect(sameRef(PRON.he, mk('he', 'm', 'name'))).toBe(true);
  });
});

describe('createLex', () => {
  it('resuelve alternativas anidadas y opciones vacías de forma reproducible', () => {
    const outputs = Array.from({ length: 20 }, (_, seed) => lex(seed).alt('[outer [inner|]|]'));
    expect(outputs.every((s) => !/[\[\]|]/.test(s))).toBe(true);
    expect(lex(12).alt('[a|[b|c]]')).toBe(lex(12).alt('[a|[b|c]]'));
  });

  it('renderiza puntuación, espacios, mayúscula, punto final y formas verbales', () => {
    const engine = lex(1);
    const S = PRON.he;
    expect(engine.render('  hello   ,  world ', { S })).toEqual({ s: 'Hello, world.', fi: null });
    expect(engine.render('"{S} wants {V0}!', { S })).toEqual({ s: '"He wants {V}!', fi: 0 });
    expect(engine.render('my sister', { S: PRON.I })).toEqual({ s: 'My sister.', fi: null });
    for (const [k, fi] of [['V0', 0], ['V1', 1], ['V2', 2], ['V3', 3], ['V4', 4], ['Vs', 1]] as const) {
      expect(engine.render(`use {${k}}`, { S })).toEqual({ s: 'Use {V}.', fi });
    }
    expect(engine.render('use {Vs}', { S: PRON.they }).fi).toBe(0);
  });

  it('elige sujetos de una lista explícita y respeta filtros de persona', () => {
    for (let seed = 0; seed < 40; seed++) {
      const p = lex(seed).subject('a:n,b:p');
      expect(['a', 'b']).toContain(p.d);
      expect(p.kind).toBe('fix');
      expect(p.p).toBe(p.d === 'a' ? '3s' : '3p');
    }
    for (let seed = 0; seed < 100; seed++) {
      const noYou = lex(seed).person({ noYou: true });
      expect(noYou.d).not.toBe('you');
      const filtered = lex(seed).person({ not: ['1s'], only: ['name'] });
      expect(filtered.kind).toBe('name');
      expect(filtered.p).not.toBe('1s');
      const onlyNp = lex(seed).person({ only: ['np'] });
      expect(onlyNp.kind).toBe('np');
    }
    expect(lex(4).subject('h', { adult: true }).kind).not.toBe('fix');
  });
});
