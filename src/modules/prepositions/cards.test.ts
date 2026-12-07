import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { CARDS, softParts, slotsOf } from './cards';
import { OPTS, RAW } from '../../data/prepositions';

const html = readFileSync('referencia/index.html', 'utf8');
const rawStart = html.indexOf('const RAW={');
const byIdStart = html.indexOf('\nconst byId', rawStart);
if (rawStart < 0 || byIdStart < 0) throw new Error('No se encontró el bloque RAW de referencia');
const optsLine = html.match(/^const OPTS=.*;$/m)?.[0];
if (!optsLine) throw new Error('No se encontró OPTS en la referencia');

const originalContext: { result?: unknown } = {};
runInNewContext(
  `${html.slice(rawStart, byIdStart)}\n${optsLine}\nglobalThis.result = { RAW, CARDS, OPTS };`,
  originalContext,
);
const original = originalContext.result as {
  RAW: Record<'v' | 'n' | 'a', string>;
  CARDS: Array<{ id: string; k: string; front: string; full: string; slots: string[][]; prep: string; hint: string; plain: string }>;
  OPTS: string[];
};

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const softHtml = (s: string) => softParts(s).map(({ text, soft }) => soft ? `<i>${esc(text)}</i>` : esc(text)).join('');

describe('dependent prepositions', () => {
  it('conserva los datos y opciones originales y genera las mismas tarjetas', () => {
    expect(RAW).toEqual(original.RAW);
    expect(OPTS).toEqual(original.OPTS);
    expect(CARDS).toHaveLength(original.CARDS.length);

    CARDS.forEach((card, i) => {
      const source = original.CARDS[i];
      expect({ id: card.id, k: card.k, slots: slotsOf(card), prep: card.prep, hint: card.hint, plain: card.plain }).toEqual({
        id: source.id, k: source.k, slots: source.slots, prep: source.prep, hint: source.hint, plain: source.plain,
      });

      let slot = 0;
      const front = card.segments.map((segment) => 'slot' in segment
        ? `<span class="gap" data-g="${slot++}"></span>`
        : softHtml(segment.text)).join('');
      const full = card.segments.map((segment) => 'slot' in segment
        ? `<b>${esc(segment.slot.join('/'))}</b>`
        : softHtml(segment.text)).join('');
      expect(front).toBe(source.front);
      expect(full).toBe(source.full);
    });
  });

  it('marca como atenuados los paréntesis y los marcadores sb/sth', () => {
    expect(softParts('help (sb) with sb/sth')).toEqual([
      { text: 'help ', soft: false }, { text: '(sb)', soft: true },
      { text: ' with ', soft: false }, { text: 'sb/sth', soft: true },
    ]);
  });
});
