// Lógica de un test de preposiciones, sin interfaz. Misma puntuación que el artefacto.
import type { Rng } from '../../engine/rng';
import type { TestRecord } from '../../storage/types';
import { CARDS, cardById, slotsOf, type Card, type Cat } from './cards';

export type Mode = 'select' | 'write';
export type Scope = 'full' | 'sample' | 'review';

/** Marca que se guarda cuando se pulsa "Don't know" */
export const PASS = '—';

export interface TestState {
  id: string;
  kind: Mode;
  scope: Scope;
  at: number;
  cats: Cat[];
  /** Ids de las tarjetas, en el orden en que salen */
  queue: string[];
  /** Tarjetas ya respondidas; queue[i] es la actual */
  i: number;
  hit: string[];
  miss: string[];
  /** Id fallada → respuestas dadas */
  wrong: Record<string, string>;
  /** Hueco activo de la tarjeta actual */
  g: number;
  /** Respuestas dadas en la tarjeta actual */
  picks: string[];
  /** La tarjeta actual ya está corregida y espera a pasar */
  done: boolean;
  /** Resultado de la tarjeta actual (solo con done) */
  ok: boolean;
}

export type TestAction = { type: 'submit'; answer: string } | { type: 'pass' } | { type: 'next' };

export function shuffle<V>(a: V[], rng: Rng = Math.random): V[] {
  for (let i = a.length - 1; i > 0; i--) {
    const j = (rng() * (i + 1)) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const poolIds = (sel: Record<Cat, boolean>): string[] => CARDS.filter((c) => sel[c.k]).map((c) => c.id);

/** Tarjetas de un test nuevo. size 0 = todas. */
export function pickIds(sel: Record<Cat, boolean>, size: number, rng: Rng = Math.random): string[] {
  const ids = shuffle(poolIds(sel), rng);
  return size && size < ids.length ? ids.slice(0, size) : ids;
}

export function startTest(
  ids: readonly string[],
  scope: Scope,
  kind: Mode,
  now = Date.now(),
  rng: Rng = Math.random,
): TestState {
  return {
    id: 't' + now,
    kind,
    scope,
    at: now,
    cats: [...new Set(ids.map((id) => cardById.get(id)!.k))],
    queue: shuffle(ids.slice(), rng),
    i: 0,
    hit: [],
    miss: [],
    wrong: {},
    g: 0,
    picks: [],
    done: false,
    ok: false,
  };
}

export const isOver = (s: TestState): boolean => s.i >= s.queue.length;

export const currentCard = (s: TestState): Card | undefined => cardById.get(s.queue[s.i]);

export const normalizeAnswer = (raw: string): string => raw.trim().toLowerCase().replace(/\s+/g, ' ');

function fail(s: TestState, picks: string[]): TestState {
  return { ...s, picks, done: true, ok: false, wrong: { ...s.wrong, [s.queue[s.i]]: picks.join(' … ') } };
}

export function testReducer(s: TestState, action: TestAction): TestState {
  const card = currentCard(s);
  if (!card) return s;
  switch (action.type) {
    case 'submit': {
      const w = normalizeAnswer(action.answer);
      if (s.done || !w) return s;
      const slots = slotsOf(card);
      const picks = [...s.picks, w];
      if (!slots[s.g].includes(w)) return fail(s, picks);
      const g = s.g + 1;
      return g < slots.length ? { ...s, g, picks } : { ...s, g, picks, done: true, ok: true };
    }
    case 'pass':
      return s.done ? s : fail(s, [...s.picks, PASS]);
    case 'next': {
      if (!s.done) return s;
      const id = s.queue[s.i];
      return {
        ...s,
        hit: s.ok ? [...s.hit, id] : s.hit,
        miss: s.ok ? s.miss : [...s.miss, id],
        i: s.i + 1,
        g: 0,
        picks: [],
        done: false,
        ok: false,
      };
    }
  }
}

/** Registro que se guarda al terminar (complete) o al salir guardando. */
export function toRecord(s: TestState, complete: boolean, now = Date.now()): TestRecord {
  return {
    id: s.id,
    kind: s.kind,
    scope: s.scope,
    at: s.at,
    cats: s.cats,
    total: s.queue.length,
    done: s.i,
    ok: s.hit.length,
    ko: s.miss.length,
    ms: now - s.at,
    complete,
    failed: s.miss.slice(),
    wrong: s.wrong,
    seen: s.hit.concat(s.miss),
  };
}
