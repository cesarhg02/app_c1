import { describe, expect, it } from 'vitest';
import { exerciseInProgress, showUpdateNotice, type ExerciseState } from './updateRule';

const idle: ExerciseState = { cardsOnScreen: false, cardsPaused: false, sentenceRuns: [false, false, false, false, false] };

describe('aviso de nueva versión', () => {
  it('no se enseña si no hay versión nueva', () => {
    expect(showUpdateNotice(false, idle)).toBe(false);
  });

  it('se enseña con versión nueva y sin ejercicios sin terminar', () => {
    expect(showUpdateNotice(true, idle)).toBe(true);
  });

  it('espera mientras hay un test de tarjetas en pantalla', () => {
    expect(showUpdateNotice(true, { ...idle, cardsOnScreen: true })).toBe(false);
  });

  it('espera si el test de tarjetas está dejado a medias', () => {
    expect(showUpdateNotice(true, { ...idle, cardsPaused: true })).toBe(false);
  });

  it('espera si cualquier módulo de frases tiene un test en curso', () => {
    for (let i = 0; i < idle.sentenceRuns.length; i++) {
      const runs = idle.sentenceRuns.map((_, j) => j === i);
      expect(showUpdateNotice(true, { ...idle, sentenceRuns: runs })).toBe(false);
    }
  });

  it('vuelve a aparecer cuando el ejercicio termina', () => {
    const busy = { ...idle, sentenceRuns: [true, false, false, false, false] };
    expect(showUpdateNotice(true, busy)).toBe(false);
    expect(showUpdateNotice(true, idle)).toBe(true);
  });

  it('exerciseInProgress es falso sin nada abierto', () => {
    expect(exerciseInProgress(idle)).toBe(false);
    expect(exerciseInProgress({ ...idle, sentenceRuns: [] })).toBe(false);
  });
});
