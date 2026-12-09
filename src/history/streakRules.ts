// Reglas de la racha diaria. Son PROVISIONALES: faltan por confirmar (docs/decisiones-pendientes.md).
// Para ajustarlas basta con cambiar estos números; la lógica y los textos los leen de aquí.

export interface StreakRules {
  /** Tests terminados que hacen falta para que un día cuente */
  testsPerDay: number;
  /** Si los repasos cuentan como test del día */
  countReviews: boolean;
  /** Días sin practicar que se perdonan… */
  freeDays: number;
  /** …en cualquier tramo de esta cantidad de días seguidos */
  everyDays: number;
}

export const STREAK_RULES: StreakRules = {
  testsPerDay: 1,
  countReviews: true,
  freeDays: 1,
  everyDays: 7,
};
