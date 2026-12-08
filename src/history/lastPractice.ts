// «Continue»: lo último que se practicó, sacado del historial.
import type { Kind, TestRecord } from '../storage/types';

export type LastPractice =
  | { part: 'prep'; mode: 'select' | 'write'; cats: string[]; size: number; count: number }
  | { part: 'cl' | 'gm'; mode: 'pick' | 'type'; count: number }
  | { part: 'nn'; mode: 'pick' | 'spot'; count: number }
  | { part: 'pv' | 'rs'; types: string[]; count: number };

/** Los repasos no cuentan: «Continue» repite la última práctica normal. */
const isReview = (scope: string): boolean => scope.endsWith('review');

export function lastPractice(tests: readonly TestRecord[]): LastPractice | null {
  for (let i = tests.length - 1; i >= 0; i--) {
    const { kind, scope, cats, total } = tests[i];
    if (isReview(scope) || !total) continue;
    const k: Kind = kind;
    if (k === 'select' || k === 'write') return { part: 'prep', mode: k, cats, size: scope === 'sample' ? total : 0, count: total };
    if (k === 'cl' || k === 'gm') return { part: k, mode: scope === `${k}type` ? 'type' : 'pick', count: total };
    if (k === 'nn') return { part: 'nn', mode: scope === 'nnspot' ? 'spot' : 'pick', count: total };
    return { part: k, types: cats, count: total };
  }
  return null;
}
