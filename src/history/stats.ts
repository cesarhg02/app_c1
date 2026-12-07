// Cálculos sobre el historial, igual que en el artefacto.
import type { Kind, TestRecord } from '../storage/types';

export const pct = (t: Pick<TestRecord, 'ok' | 'done'>): number => (t.done ? Math.round((t.ok / t.done) * 100) : 0);

export interface Weak {
  id: string;
  failed: number;
  seen: number;
}

/** Las tarjetas con peor ratio de fallos sobre veces vistas, para un tipo de test. */
export function weakest(
  tests: readonly TestRecord[],
  kind: Kind,
  isKnown: (id: string) => boolean,
  limit = 12,
): Weak[] {
  const count = new Map<string, Weak>();
  for (const t of tests) {
    if (t.kind !== kind) continue;
    for (const id of t.seen) {
      const w = count.get(id) ?? { id, failed: 0, seen: 0 };
      w.seen++;
      count.set(id, w);
    }
    for (const id of t.failed) {
      const w = count.get(id);
      if (w) w.failed++;
    }
  }
  return [...count.values()]
    .filter((w) => w.failed > 0 && isKnown(w.id))
    .sort((a, b) => b.failed / b.seen - a.failed / a.seen || b.failed - a.failed)
    .slice(0, limit);
}

export interface WeakLabel {
  lab: string;
  failed: number;
  seen: number;
}

/** Las collocations (o reglas) con peor ratio de fallos, para un módulo de frases. */
export function weakestLabels(tests: readonly TestRecord[], kind: Kind, limit = 12): WeakLabel[] {
  const count = new Map<string, WeakLabel>();
  const of = (lab: string): WeakLabel => {
    let w = count.get(lab);
    if (!w) count.set(lab, (w = { lab, failed: 0, seen: 0 }));
    return w;
  };
  for (const t of tests) {
    if (t.kind !== kind) continue;
    for (const [lab, n] of Object.entries(t.rseen ?? {})) of(lab).seen += n;
    for (const [lab, n] of Object.entries(t.rfail ?? {})) of(lab).failed += n;
  }
  return [...count.values()]
    .filter((w) => w.failed > 0)
    .sort((a, b) => b.failed / b.seen - a.failed / a.seen || b.failed - a.failed)
    .slice(0, limit);
}

/** Número de tests hechos y nota del último (los tests deben venir ordenados por fecha). */
export function statsFor(tests: readonly TestRecord[], kinds: readonly Kind[]): { n: number; last: number } | null {
  const done = tests.filter((t) => kinds.includes(t.kind) && t.done);
  if (!done.length) return null;
  return { n: done.length, last: pct(done[done.length - 1]) };
}

export function fmtTime(ms: number): string {
  const s = Math.round(ms / 1000);
  return s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`;
}

export const fmtDay = (ms: number): string =>
  new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

export const fmtDate = (ms: number): string =>
  `${fmtDay(ms)} · ${new Date(ms).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`;

export const KIND_LABEL: Record<Kind, string> = {
  select: 'Select Mode',
  write: 'Write Mode',
  rs: 'Reported speech',
  pv: 'Passive',
  cl: 'Make / get / do',
  gm: 'Give / make',
  nn: 'No / none / not',
};

export const SCOPE_LABEL: Record<string, string> = {
  full: 'Full deck',
  sample: 'Sample',
  review: 'Missed-cards review',
  rsset: 'Generated sentences',
  rsreview: 'Missed-sentences review',
  pvset: 'Generated sentences',
  pvreview: 'Missed-sentences review',
  clpick: 'Which verb?',
  cltype: 'Write the form',
  clreview: 'Missed-sentences review',
  gmpick: 'Which verb?',
  gmtype: 'Write the form',
  gmreview: 'Missed-sentences review',
  nnpick: 'Fill the gap',
  nnspot: 'Spot the mistake',
  nnreview: 'Missed-sentences review',
};
