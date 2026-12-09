// Textos de la racha, en los dos idiomas. Los números salen de las reglas, para que sigan siendo
// verdad si se cambian.
import { STREAK_RULES, type StreakRules } from '../history/streakRules';
import { L } from '../i18n';

const days = (n: number): string => L(n === 1 ? '1 day' : `${n} days`, n === 1 ? '1 día' : `${n} días`);

export const streakName = (n: number): string => L(`${n}-day streak`, `Racha de ${days(n)}`);

export const todayText = (done: boolean): string =>
  done ? L('Done today ✓', 'Hoy ya está ✓') : L('Not done yet today', 'Hoy aún no');

export function noStreakText({ testsPerDay }: StreakRules = STREAK_RULES): string {
  return testsPerDay === 1
    ? L('Finish a test to start a streak', 'Termina un test para empezar una racha')
    : L(`Finish ${testsPerDay} tests in a day to start a streak`, `Termina ${testsPerDay} tests en un día para empezar una racha`);
}

/** La regla, explicada en una o dos frases. */
export function streakRuleText({ testsPerDay, countReviews, freeDays, everyDays }: StreakRules = STREAK_RULES): string {
  const goal = testsPerDay === 1 ? L('a test', 'un test') : `${testsPerDay} tests`;
  const reviews = countReviews ? L('reviews included', 'repasos incluidos') : L('reviews not counted', 'sin contar los repasos');
  const day = L(`A day counts when you finish ${goal}, ${reviews}.`, `Un día cuenta si terminas ${goal}, ${reviews}.`);
  const miss = freeDays === 0
    ? L('Missing a day ends the streak.', 'Si faltas un día, la racha se pierde.')
    : L(`You can miss ${days(freeDays)} in every ${everyDays} without losing the streak.`, `Puedes faltar ${days(freeDays)} de cada ${everyDays} sin perder la racha.`);
  return `${day} ${miss}`;
}
