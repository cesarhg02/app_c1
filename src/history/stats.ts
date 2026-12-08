// Cálculos sobre el historial, igual que en el artefacto.
import { L } from '../i18n';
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
  new Date(ms).toLocaleDateString(L('en-GB', 'es-ES'), { day: 'numeric', month: 'short' });

export const fmtDate = (ms: number): string =>
  `${fmtDay(ms)} · ${new Date(ms).toLocaleTimeString(L('en-GB', 'es-ES'), { hour: '2-digit', minute: '2-digit' })}`;

export const KIND_LABEL: Record<Kind, string> = {
  get select() { return L("Select Mode", "Modo elegir"); },
  get write() { return L("Write Mode", "Modo escribir"); },
  get rs() { return L("Reported speech", "Estilo indirecto"); },
  get pv() { return L("Passive", "Pasiva"); },
  get cl() { return L("Make / get / do", "Make / get / do"); },
  get gm() { return L("Give / make", "Give / make"); },
  get nn() { return L("No / none / not", "No / none / not"); },
};

export const SCOPE_LABEL: Record<string, string> = {
  get full() { return L("Full deck", "Mazo completo"); },
  get sample() { return L("Sample", "Muestra"); },
  get review() { return L("Missed-cards review", "Repaso de fallos"); },
  get rsset() { return L("Generated sentences", "Frases generadas"); },
  get rsreview() { return L("Missed-sentences review", "Repaso de frases falladas"); },
  get pvset() { return L("Generated sentences", "Frases generadas"); },
  get pvreview() { return L("Missed-sentences review", "Repaso de frases falladas"); },
  get clpick() { return L("Which verb?", "¿Qué verbo?"); },
  get cltype() { return L("Write the form", "Escribe la forma"); },
  get clreview() { return L("Missed-sentences review", "Repaso de frases falladas"); },
  get gmpick() { return L("Which verb?", "¿Qué verbo?"); },
  get gmtype() { return L("Write the form", "Escribe la forma"); },
  get gmreview() { return L("Missed-sentences review", "Repaso de frases falladas"); },
  get nnpick() { return L("Fill the gap", "Rellena el hueco"); },
  get nnspot() { return L("Spot the mistake", "Encuentra el error"); },
  get nnreview() { return L("Missed-sentences review", "Repaso de frases falladas"); },
};
