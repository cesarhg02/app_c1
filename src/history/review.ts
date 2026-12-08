// Qué hay pendiente de repasar en cada módulo, calculado del historial.
// Passive y reported speech no tienen repaso todavía (decidido por César).
import { RULES } from '../data/nn';
import { COL } from '../modules/collocations/config';
import { CARDS } from '../modules/prepositions/cards';
import type { TestRecord } from '../storage/types';
import { cardStates, collocationStates, pendingIds, ruleStates } from './progress';

export type ReviewPart = 'prep' | 'cl' | 'gm' | 'nn';

export interface ReviewItem {
  /** Id de tarjeta, collocation o nombre de la regla, como se guarda en el historial */
  id: string;
  /** Texto que se muestra */
  text: string;
}

export function reviewQueue(tests: readonly TestRecord[]): { part: ReviewPart; items: ReviewItem[] }[] {
  const cards = new Map(CARDS.map((c) => [c.id, c.plain]));
  const plain = (id: string): ReviewItem => ({ id, text: id });
  const collocations = (part: 'cl' | 'gm') =>
    pendingIds(collocationStates(tests, part), COL[part].collocations.map((c) => c.lab)).map(plain);
  const queue: { part: ReviewPart; items: ReviewItem[] }[] = [
    { part: 'prep', items: pendingIds(cardStates(tests), [...cards.keys()]).map((id) => ({ id, text: cards.get(id)! })) },
    { part: 'cl', items: collocations('cl') },
    { part: 'gm', items: collocations('gm') },
    { part: 'nn', items: pendingIds(ruleStates(tests), Object.values(RULES).map((r) => r.t)).map(plain) },
  ];
  return queue.filter((q) => q.items.length > 0);
}
