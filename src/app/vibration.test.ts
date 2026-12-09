import { afterEach, describe, expect, it, vi } from 'vitest';
import { asVibration, canVibrate, setVibration, vibrateAnswer, vibrationOn } from './vibration';

afterEach(() => {
  setVibration(true);
  vi.unstubAllGlobals();
});

describe('vibración', () => {
  it('está activada por defecto', () => {
    expect(vibrationOn()).toBe(true);
  });

  it('usa una vibración corta al acertar y dos al fallar', () => {
    const vibrate = vi.fn();
    vi.stubGlobal('navigator', { vibrate });

    vibrateAnswer(true);
    expect(vibrate).toHaveBeenCalledTimes(1);
    expect(vibrate).toHaveBeenLastCalledWith(40);
    expect(typeof vibrate.mock.calls[0][0]).toBe('number');

    vibrateAnswer(false);
    expect(vibrate).toHaveBeenCalledTimes(2);
    expect(vibrate).toHaveBeenLastCalledWith([40, 90, 40]);
    expect(vibrate.mock.calls[1][0]).toHaveLength(3);
  });

  it('respeta el ajuste de activación', () => {
    const vibrate = vi.fn();
    vi.stubGlobal('navigator', { vibrate });

    setVibration(false);
    expect(vibrationOn()).toBe(false);
    vibrateAnswer(true);
    expect(vibrate).not.toHaveBeenCalled();

    setVibration(true);
    vibrateAnswer(true);
    expect(vibrate).toHaveBeenCalledTimes(1);
  });

  it('sin navigator o sin vibrate no puede vibrar y no falla', () => {
    vi.stubGlobal('navigator', undefined);
    expect(canVibrate()).toBe(false);
    expect(() => vibrateAnswer(true)).not.toThrow();

    vi.stubGlobal('navigator', {});
    expect(canVibrate()).toBe(false);
    expect(() => vibrateAnswer(false)).not.toThrow();
  });

  it('no falla si el navegador rechaza la vibración', () => {
    vi.stubGlobal('navigator', {
      vibrate: vi.fn(() => {
        throw new Error('Vibración no disponible');
      }),
    });

    expect(() => vibrateAnswer(true)).not.toThrow();
  });

  it('activa la vibración salvo con el valor «off»', () => {
    expect(asVibration(null)).toBe(true);
    expect(asVibration('on')).toBe(true);
    expect(asVibration('otro valor')).toBe(true);
    expect(asVibration('off')).toBe(false);
  });
});
