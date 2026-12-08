// Lógica de un test de voz pasiva, sin interfaz. Misma puntuación que el artefacto.
import type { PvType } from '../../data/pv';
import { pvMatch, type PvItem } from '../../engine/pv';
import type { TestRecord } from '../../storage/types';

export type PvScope = 'pvset' | 'pvreview';

export type PvMissed = PvItem & {
  /** Lo que se escribió; vacío si fue "Don't know" */
  you: string;
};

export interface PvState {
  id: string;
  scope: PvScope;
  at: number;
  /** Tipos que aparecen en el test */
  types: PvType[];
  items: PvItem[];
  /** items[i] es la frase actual; i === items.length cuando se ha terminado */
  i: number;
  ok: number;
  ko: number;
  /** La frase actual ya está corregida y espera a pasar */
  done: boolean;
  /** Solo con done: respuesta escrita, si es correcta y agente que sobra */
  ans: string;
  correct: boolean;
  warn: string | null;
  fails: PvMissed[];
  rseen: Record<string, number>;
  rfail: Record<string, number>;
}

export type PvAction =
  /** pass = "Don't know" */
  { type: 'check'; answer: string; pass?: boolean } | { type: 'next' };

export function startPv(items: PvItem[], scope: PvScope, now = Date.now()): PvState {
  return {
    id: 't' + now,
    scope,
    at: now,
    types: [...new Set(items.map((x) => x.ty))],
    items,
    i: 0,
    ok: 0,
    ko: 0,
    done: false,
    ans: '',
    correct: false,
    warn: null,
    fails: [],
    rseen: {},
    rfail: {},
  };
}

const bump = (m: Record<string, number>, keys: string[]): Record<string, number> => {
  const out = { ...m };
  for (const k of keys) out[k] = (out[k] || 0) + 1;
  return out;
};

export function pvReducer(s: PvState, action: PvAction): PvState {
  const it = s.items[s.i];
  if (!it) return s;
  if (action.type === 'next') {
    return s.done ? { ...s, i: s.i + 1, done: false, ans: '', correct: false, warn: null } : s;
  }
  const raw = action.answer.trim();
  if (s.done || (!action.pass && !raw)) return s;
  const match = action.pass ? { ok: false } : pvMatch(it, raw);
  const correct = match.ok;
  const ans = action.pass ? '' : raw;
  return {
    ...s,
    done: true,
    ans,
    correct,
    warn: ('warn' in match && match.warn) || null,
    ok: s.ok + (correct ? 1 : 0),
    ko: s.ko + (correct ? 0 : 1),
    rseen: bump(s.rseen, it.rules),
    rfail: correct ? s.rfail : bump(s.rfail, it.rules),
    fails: correct ? s.fails : [...s.fails, { ...it, you: ans }],
  };
}

export const isOver = (s: PvState): boolean => s.i >= s.items.length;

/** Frases respondidas, contando la actual si ya está corregida. */
export const answered = (s: PvState): number => s.i + (s.done ? 1 : 0);

/** Registro que se guarda al terminar o parar. Con done 0 no se guarda. */
export function toPvRecord(s: PvState, complete: boolean, now = Date.now()): TestRecord {
  return {
    id: s.id,
    kind: 'pv',
    scope: s.scope,
    at: s.at,
    cats: s.types,
    total: s.items.length,
    done: answered(s),
    ok: s.ok,
    ko: s.ko,
    ms: now - s.at,
    complete,
    failed: [],
    wrong: {},
    seen: [],
    fails: s.fails.map((x) => ({ d: x.d, a: `${x.frame} ${x.model}`, you: x.you })),
    rseen: s.rseen,
    rfail: s.rfail,
  };
}

/** Frases falladas, sin la respuesta dada, para el repaso (hay que barajarlas). */
export const reviewItems = (fails: readonly PvMissed[]): PvItem[] => fails.map(({ you: _you, ...x }) => x);
