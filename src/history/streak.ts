// Racha diaria. Se calcula entera del historial: no se guarda nada nuevo, así que al restaurar una
// copia la racha vuelve con ella.
import type { Kind, TestRecord } from '../storage/types';
import { STREAK_RULES, type StreakRules } from './streakRules';

export interface Streak {
  /** Días practicados de la racha en curso; los días perdonados no suman. 0 si está rota. */
  current: number;
  /** La racha más larga que ha habido */
  best: number;
  /** Hoy ya cuenta */
  todayDone: boolean;
}

/**
 * Número del día del calendario (días desde el 1-1-1970) en la zona horaria del dispositivo.
 * Dos días seguidos se diferencian siempre en 1, también cuando cambia la hora.
 */
export function dayNumber(ms: number): number {
  const date = new Date(ms);
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000;
}

/** El historial guarda cuándo empezó el test y lo que duró, pausas incluidas. */
const finishedAt = (test: TestRecord): number => test.at + Math.max(0, test.ms);

/** Solo cuentan los terminados con al menos `minAnswers` respuestas. */
const counts = (test: TestRecord, rules: StreakRules): boolean =>
  test.complete && test.done >= Math.max(1, rules.minAnswers) && (rules.countReviews || !test.scope.endsWith('review'));

/** Días que cuentan, en orden. Los posteriores a hoy (reloj mal puesto) se ignoran. */
function practisedDays(tests: readonly TestRecord[], today: number, rules: StreakRules): number[] {
  const perDay = new Map<number, number>();
  for (const test of tests) {
    if (!counts(test, rules)) continue;
    const day = dayNumber(finishedAt(test));
    if (day <= today) perDay.set(day, (perDay.get(day) ?? 0) + 1);
  }
  return [...perDay].filter(([, n]) => n >= rules.testsPerDay).map(([day]) => day).sort((a, b) => a - b);
}

/**
 * Intenta perdonar los días que hay entre `from` y `to` (sin incluirlos). Devuelve los días
 * perdonados de la racha, o null si alguno ya no cabe y la racha se rompe.
 */
function bridge(free: readonly number[], from: number, to: number, rules: StreakRules): number[] | null {
  const used = [...free];
  for (let day = from + 1; day < to; day++) {
    if (used.filter((other) => day - other < rules.everyDays).length >= rules.freeDays) return null;
    used.push(day);
  }
  return used;
}

export function streak(tests: readonly TestRecord[], now: number, rules: StreakRules = STREAK_RULES): Streak {
  const today = dayNumber(now);
  const days = practisedDays(tests, today, rules);
  let length = 0;
  let best = 0;
  let free: number[] = [];
  let last = 0;
  for (const day of days) {
    const kept = length ? bridge(free, last, day, rules) : null;
    // Una racha nueva empieza sin ningún día perdonado.
    free = kept ?? [];
    length = kept ? length + 1 : 1;
    best = Math.max(best, length);
    last = day;
  }
  // Hoy no ha terminado: solo se miran como perdidos los días hasta ayer.
  const alive = length > 0 && bridge(free, last, today, rules) !== null;
  return { current: alive ? length : 0, best, todayDone: length > 0 && last === today };
}

export type Area = 'grammar' | 'vocabulary';

const AREA_KINDS: Record<Area, readonly Kind[]> = {
  grammar: ['rs', 'pv', 'nn'],
  vocabulary: ['select', 'write', 'cl', 'gm'],
};

/** Subracha de gramática o de vocabulario: las mismas reglas, mirando solo los tests de esa parte. */
export const areaStreak = (tests: readonly TestRecord[], area: Area, now: number, rules: StreakRules = STREAK_RULES): Streak =>
  streak(tests.filter((test) => AREA_KINDS[area].includes(test.kind)), now, rules);

/**
 * Si este test es con el que se ha cumplido el día, los días que lleva la racha; si no, null.
 * Vale igual esté o no el test ya en el historial (se guarda mientras se pinta el resultado).
 */
export function dayCompletedBy(tests: readonly TestRecord[], record: TestRecord, rules: StreakRules = STREAK_RULES): number | null {
  if (!counts(record, rules)) return null;
  const end = finishedAt(record);
  const day = dayNumber(end);
  const others = tests.filter((test) => test.id !== record.id);
  const before = others.filter((test) => counts(test, rules) && finishedAt(test) <= end && dayNumber(finishedAt(test)) === day);
  if (before.length !== rules.testsPerDay - 1) return null;
  return streak([...others, record], end, rules).current;
}
