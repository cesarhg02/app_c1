// Cuándo se puede avisar de una versión nueva. Actualizar recarga la página en mitad de lo que se
// esté haciendo (los ejercicios a medias se guardan, pero una versión nueva puede no saber leerlos),
// así que el aviso espera a que no quede ningún ejercicio sin terminar.

export interface ExerciseState {
  /** Pantalla de tarjetas de preposiciones (test en curso). */
  cardsOnScreen: boolean;
  /** Test de tarjetas dejado con «Finish later». */
  cardsPaused: boolean;
  /** Una entrada por módulo de frases: ¿tiene un test en curso (en pantalla o dejado a medias)? */
  sentenceRuns: readonly boolean[];
}

export const exerciseInProgress = (s: ExerciseState): boolean => s.cardsOnScreen || s.cardsPaused || s.sentenceRuns.some(Boolean);

/** El aviso se enseña solo si hay versión nueva esperando y no hay ningún ejercicio sin terminar. */
export const showUpdateNotice = (needRefresh: boolean, state: ExerciseState): boolean => needRefresh && !exerciseInProgress(state);

/** Cada cuánto, con la app abierta, se pregunta al servidor si hay versión nueva. */
export const UPDATE_CHECK_MS = 60 * 60 * 1000;
