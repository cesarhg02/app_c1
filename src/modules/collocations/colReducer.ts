// Lógica de un test de collocations, sin interfaz. Misma puntuación que el artefacto.
import type { Sentence } from '../../engine/col';
import type { TestRecord } from '../../storage/types';
import type { ColId } from './config';

export type ColMode = 'pick' | 'type';
export type ColScope = `${ColId}${ColMode | 'review'}`;

export type Missed = Sentence & { you: string };

export interface ColState {
  id: string;
  module: ColId;
  mode: ColMode;
  scope: ColScope;
  at: number;
  items: Sentence[];
  /** items[i] es la frase actual; i === items.length cuando se ha terminado */
  i: number;
  ok: number;
  ko: number;
  /** La frase actual ya está corregida y espera a pasar */
  done: boolean;
  /** Solo con done: respuesta normalizada ('' = "Don't know") y si es correcta */
  ans: string;
  correct: boolean;
  fails: Missed[];
  rseen: Record<string, number>;
  rfail: Record<string, number>;
}

/** answer null = "Don't know" */
export type ColAction = { type: 'check'; answer: string | null } | { type: 'next' };

export function startCol(
  module: ColId,
  mode: ColMode,
  items: Sentence[],
  scope: ColScope,
  now = Date.now(),
): ColState {
  return {
    id: 't' + now,
    module,
    mode,
    scope,
    at: now,
    items,
    i: 0,
    ok: 0,
    ko: 0,
    done: false,
    ans: '',
    correct: false,
    fails: [],
    rseen: {},
    rfail: {},
  };
}

export const normalizeCol = (raw: string): string =>
  raw.trim().toLowerCase().replace(/[.,!?]/g, '').replace(/\s+/g, ' ');

const bump = (m: Record<string, number>, k: string): Record<string, number> => ({ ...m, [k]: (m[k] || 0) + 1 });

export function colReducer(s: ColState, action: ColAction): ColState {
  const it = s.items[s.i];
  if (!it) return s;
  if (action.type === 'next') {
    return s.done ? { ...s, i: s.i + 1, done: false, ans: '', correct: false } : s;
  }
  if (s.done) return s;
  const passed = action.answer === null;
  const ans = normalizeCol(action.answer ?? '');
  if (!passed && !ans) return s;
  const correct = !passed && (s.mode === 'pick' ? it.verbs : it.forms).includes(ans);
  return {
    ...s,
    done: true,
    ans,
    correct,
    ok: s.ok + (correct ? 1 : 0),
    ko: s.ko + (correct ? 0 : 1),
    rseen: bump(s.rseen, it.lab),
    rfail: correct ? s.rfail : bump(s.rfail, it.lab),
    fails: correct ? s.fails : [...s.fails, { ...it, you: ans }],
  };
}

export const isOver = (s: ColState): boolean => s.i >= s.items.length;

/** Frases respondidas, contando la actual si ya está corregida. */
export const answered = (s: ColState): number => s.i + (s.done ? 1 : 0);

/** Registro que se guarda al terminar o parar. Con done 0 no se guarda. */
export function toColRecord(s: ColState, complete: boolean, now = Date.now()): TestRecord {
  return {
    id: s.id,
    kind: s.module,
    scope: s.scope,
    at: s.at,
    cats: [],
    total: s.items.length,
    done: answered(s),
    ok: s.ok,
    ko: s.ko,
    ms: now - s.at,
    complete,
    failed: [],
    wrong: {},
    seen: [],
    fails: s.fails.map((x) => ({ s: x.sent.replace('{V}', '____'), a: x.model, lab: x.lab, you: x.you })),
    rseen: s.rseen,
    rfail: s.rfail,
  };
}

/** Frases falladas, sin la respuesta dada, para el repaso (hay que barajarlas). */
export const reviewItems = (fails: readonly Missed[]): Sentence[] => fails.map(({ you: _you, ...x }) => x);
