// Reglas de la racha diaria. El mínimo de preguntas, que cuenten los repasos y los 2 días perdonados cada 7 los decidió
// César el 10-12-2026 (docs/decisiones-pendientes.md).
// Para ajustarlas basta con cambiar estos números; la lógica y los textos los leen de aquí.

export interface StreakRules {
  /** Tests terminados que hacen falta para que un día cuente */
  testsPerDay: number;
  /** Preguntas respondidas mínimas (campo done, «Don't know» incluido; una tarjeta de dos huecos es una) para que un test o repaso cuente */
  minAnswers: number;
  /** Si los repasos cuentan como test del día */
  countReviews: boolean;
  /** Días sin practicar que se perdonan… */
  freeDays: number;
  /** …en cualquier tramo de esta cantidad de días seguidos */
  everyDays: number;
}

export const STREAK_RULES: StreakRules = {
  testsPerDay: 1,
  minAnswers: 10,
  countReviews: true,
  freeDays: 2,
  everyDays: 7,
};
