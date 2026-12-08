// Lógica de un test de No / none / not, sin interfaz. Misma puntuación que el artefacto.
import { ALSO, W3, type NnWord } from '../../data/nn';
import { plain, type NnItem, type NnMode } from '../../engine/nn';
import type { TestRecord } from '../../storage/types';
import { L } from '../../i18n';

export type NnScope = 'nnpick' | 'nnspot' | 'nnreview';
/** 'ok' = "Correct" (solo en Spot the mistake) */
export type NnAnswer = NnWord | 'ok';

export type NnMissed = NnItem & {
  /** Lo que se respondió, tal como se muestra */
  you: string;
};

export const MODE_NAME: Record<NnMode, string> = { get pick() { return L("Fill the gap", "Rellena el hueco"); }, get spot() { return L("Spot the mistake", "Encuentra el error"); } };

export interface NnState {
  id: string;
  mode: NnMode;
  scope: NnScope;
  at: number;
  items: NnItem[];
  /** items[i] es la frase actual; i === items.length cuando se ha terminado */
  i: number;
  ok: number;
  ko: number;
  /** La frase actual ya está corregida y espera a pasar */
  done: boolean;
  /** Solo con done: respuesta dada y si es correcta */
  ans: NnAnswer | null;
  correct: boolean;
  fails: NnMissed[];
  rseen: Record<string, number>;
  rfail: Record<string, number>;
}

export type NnAction = { type: 'check'; answer: NnAnswer } | { type: 'next' };

export function startNn(mode: NnMode, items: NnItem[], scope: NnScope, now = Date.now()): NnState {
  return {
    id: 't' + now,
    mode,
    scope,
    at: now,
    items,
    i: 0,
    ok: 0,
    ko: 0,
    done: false,
    ans: null,
    correct: false,
    fails: [],
    rseen: {},
    rfail: {},
  };
}

/** Botones de la frase, en orden (también el de las teclas 1, 2 y 3). */
export const options = (mode: NnMode, item: NnItem): NnAnswer[] =>
  mode === 'pick' ? [...W3] : ['ok', ...W3.filter((w) => w !== item.shown)];

/** Respuestas que puntúan; la primera es la principal. */
export const rightAnswers = (mode: NnMode, item: NnItem): NnAnswer[] =>
  mode === 'spot' && item.ok ? ['ok'] : [item.a, ...(ALSO[item.s] ?? [])];

export const answerLabel = (answer: NnAnswer): string => (answer === 'ok' ? 'Correct' : answer);

const bump = (m: Record<string, number>, k: string): Record<string, number> => ({ ...m, [k]: (m[k] || 0) + 1 });

export function nnReducer(s: NnState, action: NnAction): NnState {
  const it = s.items[s.i];
  if (!it) return s;
  if (action.type === 'next') {
    return s.done ? { ...s, i: s.i + 1, done: false, ans: null, correct: false } : s;
  }
  if (s.done || !options(s.mode, it).includes(action.answer)) return s;
  const correct = rightAnswers(s.mode, it).includes(action.answer);
  return {
    ...s,
    done: true,
    ans: action.answer,
    correct,
    ok: s.ok + (correct ? 1 : 0),
    ko: s.ko + (correct ? 0 : 1),
    rseen: bump(s.rseen, it.lab),
    rfail: correct ? s.rfail : bump(s.rfail, it.lab),
    fails: correct ? s.fails : [...s.fails, { ...it, you: answerLabel(action.answer) }],
  };
}

export const isOver = (s: NnState): boolean => s.i >= s.items.length;

/** Frases respondidas, contando la actual si ya está corregida. */
export const answered = (s: NnState): number => s.i + (s.done ? 1 : 0);

/** Registro que se guarda al terminar o parar. Con done 0 no se guarda. */
export function toNnRecord(s: NnState, complete: boolean, now = Date.now()): TestRecord {
  const spot = s.mode === 'spot';
  return {
    id: s.id,
    kind: 'nn',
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
    fails: s.fails.map((x) => ({
      s: plain(x, spot ? x.shown : undefined),
      a: spot ? (x.ok ? 'Correct' : `${x.shown} → ${x.a}`) : x.a,
      lab: x.lab,
      you: x.you,
    })),
    rseen: s.rseen,
    rfail: s.rfail,
  };
}

/** Frases falladas, sin la respuesta dada, para el repaso (hay que barajarlas). */
export const reviewItems = (fails: readonly NnMissed[]): NnItem[] => fails.map(({ you: _you, ...x }) => x);
