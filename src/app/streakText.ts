// Textos de la racha, en los dos idiomas. Los números salen de las reglas, para que sigan siendo
// verdad si se cambian.
import { STREAK_RULES, type StreakRules } from '../history/streakRules';
import { L } from '../i18n';

const days = (n: number): string => L(n === 1 ? '1 day' : `${n} days`, n === 1 ? '1 día' : `${n} días`);

export const streakName = (n: number): string => L(`${n}-day streak`, `Racha de ${days(n)}`);

export const bestText = (n: number): string => L(`Best streak: ${days(n)}.`, `Mejor racha: ${days(n)}.`);

export const todayText = (done: boolean): string =>
  done ? L('Done today ✓', 'Hoy ya está ✓') : L('Not done yet today', 'Hoy aún no');

/** «un test» o «N tests», con el mínimo de respuestas si lo hay. */
function goalText({ testsPerDay, minAnswers }: StreakRules): string {
  const goal = testsPerDay === 1 ? L('a test', 'un test') : `${testsPerDay} tests`;
  return minAnswers > 1 ? L(`${goal} of ${minAnswers}+ questions`, `${goal} de ${minAnswers} preguntas o más`) : goal;
}

export function noStreakText(rules: StreakRules = STREAK_RULES): string {
  const goal = goalText(rules);
  return rules.testsPerDay === 1
    ? L(`Finish ${goal} to start a streak`, `Termina ${goal} para empezar una racha`)
    : L(`Finish ${goal} in a day to start a streak`, `Termina ${goal} en un día para empezar una racha`);
}

/** La regla, explicada en una o dos frases. */
export function streakRuleText(rules: StreakRules = STREAK_RULES): string {
  const { countReviews, freeDays, everyDays } = rules;
  const goal = goalText(rules);
  const reviews = countReviews ? L('reviews included', 'repasos incluidos') : L('reviews not counted', 'sin contar los repasos');
  const day = L(`A day counts when you finish ${goal}, ${reviews}.`, `Un día cuenta si terminas ${goal}, ${reviews}.`);
  const miss = freeDays === 0
    ? L('Missing a day ends the streak.', 'Si faltas un día, la racha se pierde.')
    : L(`You can miss ${days(freeDays)} in every ${everyDays} without losing the streak.`, `Puedes faltar ${days(freeDays)} de cada ${everyDays} sin perder la racha.`);
  return `${day} ${miss}`;
}
