// Progreso y repaso. Todo se calcula del historial: no se guarda nada nuevo.
import type { Kind, TestRecord } from '../storage/types';
import { pct } from './stats';

/** Aciertos seguidos para dar por dominada una tarjeta o collocation (decidido por César). */
export const MASTERY_STREAK = 3;
/** Tests seguidos sin fallar una regla de no / none / not para sacarla del repaso. */
export const RULE_CLEAN_TESTS = 2;

export interface ItemState {
  /** Aciertos seguidos desde el último fallo */
  streak: number;
  /** Se ha fallado alguna vez y aún no se ha recuperado */
  pending: boolean;
}

/** Los tests de cada función deben venir ordenados por fecha, como los devuelve storage. */

/** Tarjetas de dependent prepositions: los dos modos suman juntos. */
export function cardStates(tests: readonly TestRecord[]): Map<string, ItemState> {
  const states = new Map<string, ItemState>();
  for (const test of tests) {
    if (test.kind !== 'select' && test.kind !== 'write') continue;
    const failed = new Set(test.failed);
    for (const id of test.seen) {
      const state = states.get(id) ?? { streak: 0, pending: false };
      if (failed.has(id)) {
        state.streak = 0;
        state.pending = true;
      } else {
        state.streak++;
        if (state.streak >= MASTERY_STREAK) state.pending = false;
      }
      states.set(id, state);
    }
  }
  return states;
}

/**
 * Collocations de un módulo. Como no se guarda el orden dentro de un test, cualquier fallo
 * en el test deja la racha de esa collocation a cero.
 */
export function collocationStates(tests: readonly TestRecord[], kind: 'cl' | 'gm'): Map<string, ItemState> {
  const states = new Map<string, ItemState>();
  for (const test of tests) {
    if (test.kind !== kind) continue;
    for (const [label, seen] of Object.entries(test.rseen ?? {})) {
      const state = states.get(label) ?? { streak: 0, pending: false };
      if (test.rfail?.[label]) {
        state.streak = 0;
        state.pending = true;
      } else {
        state.streak += seen;
        if (state.streak >= MASTERY_STREAK) state.pending = false;
      }
      states.set(label, state);
    }
  }
  return states;
}

/** Reglas de no / none / not: salen del repaso tras 2 tests seguidos en los que aparecen sin fallo. */
export function ruleStates(tests: readonly TestRecord[]): Map<string, ItemState> {
  const states = new Map<string, ItemState>();
  for (const test of tests) {
    if (test.kind !== 'nn') continue;
    for (const label of Object.keys(test.rseen ?? {})) {
      const state = states.get(label) ?? { streak: 0, pending: false };
      if (test.rfail?.[label]) {
        state.streak = 0;
        state.pending = true;
      } else {
        state.streak++;
        if (state.streak >= RULE_CLEAN_TESTS) state.pending = false;
      }
      states.set(label, state);
    }
  }
  return states;
}

/** Cuántos de los elementos actuales están dominados (los que ya no existan no cuentan). */
export function mastered(states: Map<string, ItemState>, ids: readonly string[]): number {
  return ids.filter((id) => (states.get(id)?.streak ?? 0) >= MASTERY_STREAK).length;
}

export const pendingIds = (states: Map<string, ItemState>, ids: readonly string[]): string[] =>
  ids.filter((id) => states.get(id)?.pending);

/** Porcentaje entero que no dice 100 % hasta que esté todo, ni 0 % habiendo algo. */
export function share(part: number, total: number): number {
  if (!total || !part) return 0;
  if (part >= total) return 100;
  return Math.min(99, Math.max(1, Math.round((part / total) * 100)));
}

/**
 * Media de los 3 últimos tests terminados (menos si aún no hay 3); null si no hay ninguno.
 * Los repasos no cuentan: solo traen lo fallado y bajarían la media sin que el nivel empeore.
 */
export function recentAverage(tests: readonly TestRecord[], kinds: readonly Kind[]): number | null {
  const last = tests.filter((t) => kinds.includes(t.kind) && t.complete && t.done && !t.scope.endsWith('review')).slice(-3);
  if (!last.length) return null;
  return Math.round(last.reduce((sum, t) => sum + pct(t), 0) / last.length);
}
