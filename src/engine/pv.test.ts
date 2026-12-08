import { describe, expect, it } from 'vitest';
import { createPvGen, norm, pvMatch } from './pv';
import type { PvItem } from './pv';
import { mulberry32 } from './rng';

describe('norm', () => {
  it('normaliza mayúsculas, puntuación y comillas curvas', () => {
    expect(norm('“THE BOOK,” she said!')).toBe('the book she said');
    expect(norm('She’s been “READY”; isn’t it?')).toBe('she has been ready is not it');
  });

  it('expande contracciones y normaliza gotten', () => {
    expect(norm("I don't think I'm sure we're ready; they've said she'll have gotten it."))
      .toBe('i do not think i am sure we are ready they have said she will have got it');
    expect(norm("It's ready")).toBe("it's ready");
  });

  it('quita that cuando aparece al principio', () => {
    expect(norm('THAT the parcel was delivered.')).toBe('the parcel was delivered');
    expect(norm('I heard that the parcel was delivered.')).toBe('i heard that the parcel was delivered');
  });
});

describe('pvMatch', () => {
  const item = { frame: 'The book', acc: ['was written by alex', 'was written yesterday', 'was written'] };

  it('acepta una respuesta exacta normalizada', () => {
    expect(pvMatch(item, 'WAS WRITTEN BY ALEX.')).toEqual({ ok: true });
  });

  it('quita el frame si se repite al principio', () => {
    expect(pvMatch(item, 'The book was written by Alex')).toEqual({ ok: true });
  });

  it.each(['someone', 'people'])('acepta by %s de más y avisa del agente', (agent) => {
    expect(pvMatch(item, `was written by ${agent}`)).toEqual({ ok: true, warn: agent });
  });

  it('acepta un agente concreto de más con warn null', () => {
    expect(pvMatch(item, 'was written by the police')).toEqual({ ok: true, warn: null });
  });

  it('rechaza una respuesta errónea', () => {
    expect(pvMatch(item, 'was writing by Alex')).toEqual({ ok: false });
  });
});

describe('createPvGen', () => {
  it('genera n frases únicas de los tipos pedidos y acepta cada modelo', () => {
    const items = createPvGen(mulberry32(24680))(36, ['b', 'i', 'c']);
    const requested = new Set(['b', 'i', 'c']);

    expect(items).toHaveLength(36);
    expect(new Set(items.map((item) => `${item.d}${item.frame}`)).size).toBe(items.length);
    expect(items.every((item) => requested.has(item.ty))).toBe(true);
    expect(items.every((item) => pvMatch(item, `${item.frame} ${item.model}`).ok)).toBe(true);
  });

  it('limita la generación a los tipos solicitados', () => {
    const items = createPvGen(mulberry32(13579))(20, ['c']);

    expect(items).toHaveLength(20);
    expect(items.every((item: PvItem) => item.ty === 'c')).toBe(true);
  });
});

describe('mejoras de corrección aprobadas', () => {
  const items = Array.from({ length: 200 }, (_, seed) => createPvGen(mulberry32(seed))(30, ['b', 'i', 'c'])).flat();
  const find = (test: (item: PvItem) => boolean): PvItem => {
    const item = items.find(test);
    if (!item) throw new Error('no ha salido ninguna frase así');
    return item;
  };
  const ok = (item: PvItem, answer: string) => expect(pvMatch(item, answer).ok, `${item.d} → ${answer}`).toBe(true);
  const ko = (item: PvItem, answer: string) => expect(pvMatch(item, answer).ok, `${item.d} → ${answer}`).toBe(false);

  it('acepta los números en cifra y en letra', () => {
    expect(norm("two days ago at eight o'clock from seven to ten")).toBe("2 days ago at 8 o'clock from 7 to 10");
    expect(norm('over a hundred years ago')).toBe(norm('over 100 years ago'));
    expect(norm('over a million a year')).toBe(norm('over 1 million a year'));
    expect(norm('in the nineteenth century')).toBe(norm('in the 19th century'));
    const item = find((x) => x.model.includes('two days ago'));
    ok(item, item.model.replace('two days ago', '2 days ago'));
  });

  it('acepta recently tras el primer auxiliar', () => {
    for (const ty of ['b', 'c'] as const) {
      const item = find((x) => x.ty === ty && x.model.includes('recently'));
      ok(item, item.model.replace(' recently', '').replace(' ', ' recently '));
      ok(item, item.model);
    }
  });

  it('en la pasiva acepta recently también tras been', () => {
    const item = find((x) => x.ty === 'b' && x.model.includes('recently'));
    ok(item, item.model.replace(' recently', '').replace(' been ', ' been recently '));
    ko(item, item.model.replace(' recently', '').replace(/^(\w+) been (\w+)/, '$1 been $2 been recently'));
  });

  it.each(['The fish', 'The series', 'The whole class'])('acepta singular y plural con %s', (frame) => {
    const item = find((x) => x.frame === frame && /^(was|were|is|are|has|have) /.test(x.model));
    const other: Record<string, string> = { was: 'were', were: 'was', is: 'are', are: 'is', has: 'have', have: 'has' };
    ok(item, item.model.replace(/^\w+/, (w) => other[w]));
  });

  it('no acepta los dos números en los demás sujetos', () => {
    const item = find((x) => x.ty === 'b' && x.frame === 'The meeting' && x.model.startsWith('was '));
    ko(item, item.model.replace(/^was/, 'were'));
  });
});
