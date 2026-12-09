// Vibración al corregir: un toque al acertar y dos al fallar. Solo donde el navegador la ofrece
// (Android; en iPhone no existe). Es el único sitio que llama a navigator.vibrate.
import { useEffect, useRef } from 'react';

/** Preferencia del dispositivo ('on' | 'off'). No viaja en la copia de seguridad. */
export const VIBRATION_PREF = 'vibration';
/** Milisegundos: vibra, o vibra, pausa y vibra. */
const HIT = 40;
const MISS = [40, 90, 40];

let enabled = true;
export const vibrationOn = (): boolean => enabled;
export const setVibration = (on: boolean): void => {
  enabled = on;
};
/** Activada salvo que se haya apagado a propósito. */
export const asVibration = (value: string | null): boolean => value !== 'off';

export const canVibrate = (): boolean => typeof globalThis.navigator?.vibrate === 'function';

export function vibrateAnswer(correct: boolean): void {
  if (!enabled || !canVibrate()) return;
  try {
    navigator.vibrate(correct ? HIT : [...MISS]);
  } catch {
    // Si el navegador la bloquea, el ejercicio sigue igual.
  }
}

/** Vibra en el momento de corregir; no al volver a un ejercicio que ya estaba corregido. */
export function useAnswerVibration(done: boolean, correct: boolean): void {
  const wasDone = useRef(done);
  useEffect(() => {
    if (done && !wasDone.current) vibrateAnswer(correct);
    wasDone.current = done;
  }, [done]);
}
