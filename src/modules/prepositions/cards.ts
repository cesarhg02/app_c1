// Convierte las listas de texto del artefacto en tarjetas.
// Formato de cada línea: "texto [prep] texto [prep/prep]~pista"
import { RAW } from '../../data/prepositions';
import { L } from '../../i18n';

export type Cat = 'v' | 'n' | 'a';

export type Segment = { text: string } | { slot: string[] };

export interface Card {
  /** 'v:depend [on]', igual que en el artefacto: es lo que se guarda en el historial */
  id: string;
  k: Cat;
  segments: Segment[];
  /** Preposiciones del reverso: 'with … about' */
  prep: string;
  hint: string;
  /** Frase sin corchetes, para listas y búsqueda */
  plain: string;
}

export const CATS: readonly Cat[] = ['v', 'n', 'a'];

export const CAT: Record<Cat, { name: string; c: string; fg: string }> = {
  v: { get name() { return L("Verbs", "Verbos"); }, c: 'var(--v)', fg: '#fff' },
  n: { get name() { return L("Nouns", "Sustantivos"); }, c: 'var(--n)', fg: '#fff' },
  a: { get name() { return L("Adjectives", "Adjetivos"); }, c: 'var(--a)', fg: '#1d1a10' },
};

export function parseCard(k: Cat, line: string): Card {
  const [txt, hint] = line.split('~');
  const segments: Segment[] = txt
    .split(/(\[[^\]]+\])/)
    .filter(Boolean)
    .map((p) => (p[0] === '[' ? { slot: p.slice(1, -1).split('/') } : { text: p }));
  return {
    id: `${k}:${txt}`,
    k,
    segments,
    prep: slotsOf({ segments }).map((s) => s.join(' / ')).join(' … '),
    hint: hint || '',
    plain: txt.replace(/[[\]]/g, ''),
  };
}

/** Respuestas válidas de cada hueco, en orden. */
export function slotsOf(card: Pick<Card, 'segments'>): string[][] {
  return card.segments.flatMap((s) => ('slot' in s ? [s.slot] : []));
}

/** Trocea un texto marcando lo que va atenuado: (opcional), sb, sth y sb/sth. */
export function softParts(text: string): { text: string; soft: boolean }[] {
  const parts: { text: string; soft: boolean }[] = [];
  let last = 0;
  for (const m of text.matchAll(/\([^)]*\)|(?<=^|\s)(?:sb\/sth|sb|sth)(?=\s|$)/g)) {
    if (m.index > last) parts.push({ text: text.slice(last, m.index), soft: false });
    parts.push({ text: m[0], soft: true });
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last), soft: false });
  return parts;
}

export const CARDS: Card[] = CATS.flatMap((k) => RAW[k].split('|').map((line) => parseCard(k, line)));

export const cardById: ReadonlyMap<string, Card> = new Map(CARDS.map((c) => [c.id, c]));
