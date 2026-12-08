import { describe, expect, it } from 'vitest';
import { norm as pvNorm } from '../engine/pv';
import { norm, rsGen, rsMatch } from '../engine/rs';
import { markAnswer, type MarkOptions } from './markAnswer';

const wrongWords = (raw: string, options: Partial<MarkOptions> & { acc: string[] }) =>
  markAnswer(raw, { frame: 'Emma said', norm, ...options })
    .filter((w) => w.wrong)
    .map((w) => w.t);

const acc = ['my landlady was going to play tennis'];

describe('markAnswer', () => {
  it('marca solo la palabra equivocada', () => {
    expect(wrongWords('your landlady was going to play tennis', { acc })).toEqual(['your']);
  });

  it('no marca nada si coincide, ignorando mayúsculas y puntuación', () => {
    expect(wrongWords('My landlady was going to play tennis.', { acc })).toEqual([]);
  });

  it('no marca el principio repetido ni el "that" opcional', () => {
    expect(wrongWords('Emma said that your landlady was going to play tennis', { acc, optionalThat: true })).toEqual(['your']);
  });

  it('compara con la respuesta aceptada más parecida', () => {
    expect(wrongWords('he asked whether I were ill', { acc: ['if i was ill', 'he asked whether i was ill'] })).toEqual(['were']);
  });

  it('entiende las contracciones', () => {
    expect(wrongWords("she wasn't ill", { acc: ['she was not ill'] })).toEqual([]);
    expect(wrongWords("she'd left", { acc: ['she had left'] })).toEqual([]);
    expect(wrongWords("it's been sold", { acc: ['it has been sold'], norm: pvNorm })).toEqual([]);
  });

  it('tolera un "by X" de más en la pasiva', () => {
    const options = { acc: ['was stolen yesterday'], norm: pvNorm, frame: 'The car', extraBy: true };
    expect(wrongWords('was stole by someone yesterday', options)).toEqual(['stole']);
  });

  it('con una respuesta que no se parece, marca todo', () => {
    expect(wrongWords('no idea', { acc })).toEqual(['no', 'idea']);
  });

  it('nunca marca nada en una respuesta que el corrector da por buena', () => {
    for (const item of rsGen(200, ['s', 'q', 'c'])) {
      for (const answer of item.acc) {
        if (!rsMatch(item, answer)) continue;
        const marked = markAnswer(answer, { frame: item.frame, acc: item.acc, norm, optionalThat: item.ty === 's' });
        expect(marked.filter((w) => w.wrong)).toEqual([]);
      }
    }
  });
});
