import { afterEach, describe, expect, it } from 'vitest';
import { areaStreak, dayCompletedBy, dayNumber, streak } from './streak';
import type { StreakRules } from './streakRules';
import { STREAK_RULES } from './streakRules';
import { createLocalStorage, type KeyValue } from '../storage/localStorage';
import type { TestRecord } from '../storage/types';

const rec = (id: string, at: number, extra: Partial<TestRecord> = {}): TestRecord => ({
  id, at, kind: 'select', scope: 'full', cats: [], total: 10, done: 10, ok: 10, ko: 0, ms: 0,
  complete: true, failed: [], wrong: {}, seen: [], ...extra,
});
const local = (year: number, month: number, day: number, hour = 12, minute = 0) => new Date(year, month - 1, day, hour, minute).getTime();
const day = (year: number, month: number, date: number, hour = 12, minute = 0, extra: Partial<TestRecord> = {}) =>
  rec(`t-${year}-${month}-${date}-${hour}-${minute}-${Math.random()}`, local(year, month, date, hour, minute), extra);
const result = (tests: TestRecord[], now: number, rules: Partial<StreakRules> = {}) =>
  streak(tests, now, { ...STREAK_RULES, ...rules });
const rules = (freeDays: number, everyDays = 7): StreakRules => ({ ...STREAK_RULES, freeDays, everyDays });

const originalTZ = process.env.TZ;
afterEach(() => {
  if (originalTZ === undefined) delete process.env.TZ;
  else process.env.TZ = originalTZ;
});

describe('racha diaria', () => {
  it('cuenta el momento de terminar, incluido el cambio de día a las 23:59 y 00:01', () => {
    const late = rec('late', local(2026, 6, 1, 23, 59), { ms: 2 * 60_000 });
    expect(result([late], local(2026, 6, 2, 12))).toEqual({ current: 1, best: 1, todayDone: true });
    expect(dayNumber(local(2026, 6, 2, 0, 1))).toBe(dayNumber(local(2026, 6, 2, 23, 59)));
  });

  it('mantiene la continuidad al cambiar de mes y de año', () => {
    expect(result([day(2026, 1, 31), day(2026, 2, 1)], local(2026, 2, 1, 20))).toEqual({ current: 2, best: 2, todayDone: true });
    expect(result([day(2026, 12, 31), day(2027, 1, 1)], local(2027, 1, 1, 20))).toEqual({ current: 2, best: 2, todayDone: true });
  });

  it('interpreta los días en la zona del dispositivo y permite zonas con media hora de desfase', () => {
    process.env.TZ = 'UTC';
    const pair = [Date.UTC(2026, 0, 1, 18, 15), Date.UTC(2026, 0, 1, 18, 45)];
    expect(dayNumber(pair[0])).toBe(dayNumber(pair[1]));
    process.env.TZ = 'Asia/Kolkata';
    expect(dayNumber(pair[0])).not.toBe(dayNumber(pair[1]));
    process.env.TZ = 'UTC';
    const halfHourPair = [Date.UTC(2026, 0, 1, 18, 20), Date.UTC(2026, 0, 1, 18, 40)];
    process.env.TZ = 'Asia/Kolkata';
    expect(dayNumber(halfHourPair[0])).not.toBe(dayNumber(halfHourPair[1]));
  });

  it('trata los cambios de hora de Europe/Madrid como días consecutivos', () => {
    process.env.TZ = 'Europe/Madrid';
    expect(result([day(2027, 3, 28), day(2027, 3, 29)], local(2027, 3, 29, 20))).toMatchObject({ current: 2, todayDone: true });
    expect(result([day(2026, 10, 25), day(2026, 10, 26)], local(2026, 10, 26, 20))).toMatchObject({ current: 2, todayDone: true });
  });

  it('dos tests separados por dos minutos a medianoche son dos días', () => {
    const tests = [day(2026, 6, 1, 23, 59), day(2026, 6, 2, 0, 1)];
    expect(result(tests, local(2026, 6, 2, 0, 2))).toEqual({ current: 2, best: 2, todayDone: true });
  });

  it.each(['Europe/Madrid', 'America/Santiago', 'Australia/Lord_Howe'])('en %s, los días de 23 o 25 horas cuentan como uno, también pegados a medianoche', (zone) => {
    process.env.TZ = zone;
    // Dos años seguidos de tests, alternando justo después y justo antes de medianoche.
    const tests = Array.from({ length: 730 }, (_, i) => day(2026, 1, 1 + i, i % 2 ? 23 : 0, i % 2 ? 59 : 1));
    expect(result(tests, local(2026, 1, 730, 23, 59))).toEqual({ current: 730, best: 730, todayDone: true });
  });

  it('el mismo historial puede dar otra racha en otra zona horaria', () => {
    const tests = [rec('a', Date.UTC(2026, 0, 1, 12)), rec('b', Date.UTC(2026, 0, 1, 23, 30))];
    const now = Date.UTC(2026, 0, 1, 23, 45);
    process.env.TZ = 'UTC';
    expect(result(tests, now)).toMatchObject({ current: 1 });
    process.env.TZ = 'Europe/Madrid';
    expect(result(tests, now)).toMatchObject({ current: 2 });
  });

  it('perdona solo el número permitido de días sin práctica en cualquier tramo', () => {
    const at = (n: number) => day(2026, 4, 1 + n);
    const now = (n: number) => local(2026, 4, 1 + n, 20);
    expect(result([at(0), at(2)], now(2), rules(1))).toMatchObject({ current: 2, best: 2 });
    expect(result([at(0), at(3)], now(3), rules(1))).toMatchObject({ current: 1, best: 1 });
    // Los días perdidos 1 y 7 están separados por seis días: no caben en la ventana.
    expect(result([at(0), at(2), at(3), at(4), at(5), at(6), at(8)], now(8), rules(1))).toMatchObject({ current: 1, best: 6 });
    // Los días perdidos 1 y 8 están separados por siete días: cada ventana admite uno.
    expect(result([at(0), at(2), at(3), at(4), at(5), at(6), at(7), at(9)], now(9), rules(1))).toMatchObject({ current: 8, best: 8 });
    // Si el segundo día sin práctica es hoy, todavía no se considera perdido.
    expect(result([at(0), at(2), at(3), at(4), at(5), at(6)], now(6), rules(1))).toMatchObject({ current: 6, todayDone: true });
    expect(result([at(0), at(2), at(3), at(4), at(5), at(6)], now(7), rules(1))).toMatchObject({ current: 6, todayDone: false });
    expect(result([at(0), at(2), at(3), at(4), at(5), at(6), at(7)], now(8), rules(1))).toMatchObject({ current: 7, todayDone: false });
    expect(result([at(0), at(2)], now(2), rules(0))).toMatchObject({ current: 1, best: 1 });
    expect(result([at(0), at(3)], now(3), rules(2))).toMatchObject({ current: 2, best: 2 });
  });

  it('considera la racha viva hasta hoy aunque hoy no se haya practicado, y rompe al vencer el margen', () => {
    const d = (n: number) => day(2026, 5, 1 + n);
    expect(result([d(0)], local(2026, 5, 2), rules(0))).toEqual({ current: 1, best: 1, todayDone: false });
    expect(result([d(0)], local(2026, 5, 3), rules(0))).toEqual({ current: 0, best: 1, todayDone: false });
    expect(result([d(0)], local(2026, 5, 4), rules(2))).toEqual({ current: 1, best: 1, todayDone: false });
    expect(result([d(0), d(1), d(4)], local(2026, 5, 5), rules(1))).toEqual({ current: 1, best: 2, todayDone: true });
  });

  it('reinicia una racha rota sin arrastrar días libres y calcula la mejor racha', () => {
    const dates = [1, 2, 7, 8, 9].map(n => day(2026, 7, n));
    expect(result(dates, local(2026, 7, 9), rules(1))).toEqual({ current: 3, best: 3, todayDone: true });
  });

  it('ignora días posteriores a hoy, historiales desordenados y devuelve cero si está vacío', () => {
    const today = local(2026, 8, 10);
    expect(result([], today)).toEqual({ current: 0, best: 0, todayDone: false });
    expect(result([day(2026, 8, 12), day(2026, 8, 10), day(2026, 8, 9)], today)).toEqual({ current: 2, best: 2, todayDone: true });
  });

  it('excluye tests sin terminar y los de cero respuestas, y configura repasos y umbral diario', () => {
    const today = local(2026, 9, 3);
    const records = [
      day(2026, 9, 3, 9, 0, { complete: false }), day(2026, 9, 3, 10, 0, { done: 0 }),
      day(2026, 9, 3, 11, 0, { scope: 'full-review' }),
    ];
    expect(result(records, today, { countReviews: false })).toEqual({ current: 0, best: 0, todayDone: false });
    expect(result(records, today, { countReviews: true })).toEqual({ current: 1, best: 1, todayDone: true });
    const two = [day(2026, 9, 3, 9), day(2026, 9, 3, 10)];
    expect(result(two, today, { testsPerDay: 2 })).toMatchObject({ current: 1, todayDone: true });
    expect(result(two.slice(0, 1), today, { testsPerDay: 2 })).toEqual({ current: 0, best: 0, todayDone: false });
  });

  it('asigna el test que empieza un día y termina al siguiente al día de finalización', () => {
    const started = rec('cross', local(2026, 10, 1, 23, 59), { ms: 2 * 60_000 });
    expect(result([started], local(2026, 10, 2, 12))).toEqual({ current: 1, best: 1, todayDone: true });
  });
});

describe('día cumplido por un test', () => {
  it('devuelve racha para el primer test del día y no para un test anterior al umbral', () => {
    const first = day(2026, 2, 5, 9), second = day(2026, 2, 5, 10);
    expect(dayCompletedBy([], first)).toBe(1);
    expect(dayCompletedBy([first], second)).toBeNull();
  });

  it('rechaza los no terminados, admite el registro ya presente y no se invalida por un test posterior', () => {
    const first = day(2026, 2, 6, 9), second = day(2026, 2, 6, 10), later = day(2026, 2, 6, 11);
    expect(dayCompletedBy([], { ...first, complete: false })).toBeNull();
    expect(dayCompletedBy([first], first)).toBe(1);
    expect(dayCompletedBy([first, second], first)).toBe(1);
    expect(dayCompletedBy([first], second)).toBeNull();
    expect(dayCompletedBy([first], later)).toBeNull();
  });

  it('devuelve la longitud cuando el registro cumple testsPerDay', () => {
    const yesterday = day(2026, 3, 1), yesterday2 = day(2026, 3, 1, 13), first = day(2026, 3, 2, 9), second = day(2026, 3, 2, 10);
    expect(dayCompletedBy([yesterday, yesterday2], first, { ...STREAK_RULES, testsPerDay: 2 })).toBeNull();
    expect(dayCompletedBy([yesterday, yesterday2, first], second, { ...STREAK_RULES, testsPerDay: 2 })).toBe(2);
  });
});

describe('racha tras restaurar una copia', () => {
  class Memory implements KeyValue {
    data = new Map<string, string>();
    get length() { return this.data.size; }
    key(i: number) { return [...this.data.keys()][i] ?? null; }
    getItem(k: string) { return this.data.get(k) ?? null; }
    setItem(k: string, v: string) { this.data.set(k, v); }
    removeItem(k: string) { this.data.delete(k); }
  }
  const setup = (memory = new Memory()) => ({ memory, storage: createLocalStorage(() => memory) });

  it('conserva la racha al importar en almacén vacío y al sumar a uno parcial sin duplicar', async () => {
    const dates = [day(2026, 11, 1), day(2026, 11, 2), day(2026, 11, 4)];
    const from = setup();
    for (const test of dates) await from.storage.saveTest(test);
    const now = local(2026, 11, 4, 20);
    const expected = result(await from.storage.loadTests(), now);
    const copy = await from.storage.exportData();

    const empty = setup();
    await empty.storage.importData(copy);
    expect(result(await empty.storage.loadTests(), now)).toEqual(expected);

    const partial = setup();
    await partial.storage.saveTest(dates[0]);
    await partial.storage.importData(copy);
    const loaded = await partial.storage.loadTests();
    expect(loaded).toHaveLength(3);
    expect(result(loaded, now)).toEqual(expected);
  });
});

describe('mínimo de respuestas (decisión de César, 10-12-2026)', () => {
  const today = local(2026, 11, 4);
  it('un test o repaso con 9 respuestas no cuenta; con 10 sí, también si todas son «Don\'t know»', () => {
    expect(STREAK_RULES.minAnswers).toBe(10);
    expect(STREAK_RULES.testsPerDay).toBe(1);
    expect(STREAK_RULES.countReviews).toBe(true);
    expect(result([day(2026, 11, 4, 9, 0, { done: 9, ok: 9 })], today)).toEqual({ current: 0, best: 0, todayDone: false });
    expect(result([day(2026, 11, 4, 9, 0, { scope: 'full-review', total: 1, done: 1, ok: 1 })], today)).toEqual({ current: 0, best: 0, todayDone: false });
    expect(result([day(2026, 11, 4, 9, 0, { scope: 'full-review', total: 12, done: 10, ok: 4 })], today)).toEqual({ current: 1, best: 1, todayDone: true });
    expect(result([day(2026, 11, 4, 9, 0, { done: 10, ok: 0, ko: 10 })], today)).toEqual({ current: 1, best: 1, todayDone: true });
  });

  it('varios tests cortos el mismo día no suman respuestas entre sí', () => {
    const short = [day(2026, 11, 4, 9, 0, { done: 5 }), day(2026, 11, 4, 10, 0, { done: 5 })];
    expect(result(short, today)).toEqual({ current: 0, best: 0, todayDone: false });
  });

  it('un test corto no celebra el día y no impide que lo celebre el siguiente largo', () => {
    const short = day(2026, 11, 4, 9, 0, { done: 9 }), long = day(2026, 11, 4, 10, 0);
    expect(dayCompletedBy([], short)).toBeNull();
    expect(dayCompletedBy([short], long)).toBe(1);
  });
});

describe('días perdonados (decisión de César, 10-12-2026)', () => {
  it('perdona 2 días en cualquier tramo de 7', () => {
    expect(STREAK_RULES.freeDays).toBe(2);
    expect(STREAK_RULES.everyDays).toBe(7);
  });

  it('2 días seguidos sin practicar no rompen la racha; 3 sí', () => {
    const two = [day(2026, 12, 1), day(2026, 12, 4)];
    expect(result(two, local(2026, 12, 4, 20))).toEqual({ current: 2, best: 2, todayDone: true });
    const three = [day(2026, 12, 1), day(2026, 12, 5)];
    expect(result(three, local(2026, 12, 5, 20))).toEqual({ current: 1, best: 1, todayDone: true });
  });

  it('un fin de semana entero se perdona, pero no un tercer fallo en el mismo tramo de 7', () => {
    // Lunes 7 a viernes 11, sin sábado 12 ni domingo 13, lunes 14 y martes 15
    const weekdays = [7, 8, 9, 10, 11, 14, 15].map((n) => day(2026, 12, n));
    expect(result(weekdays, local(2026, 12, 15, 20))).toEqual({ current: 7, best: 7, todayDone: true });
    // Falta también el jueves 17: es el tercer día perdido entre el 12 y el 18
    expect(result([...weekdays, day(2026, 12, 16), day(2026, 12, 18)], local(2026, 12, 18, 20))).toMatchObject({ current: 1, best: 8 });
    // Con 7 días de distancia vuelve a caber: 12 y 13 perdonados, luego 19 y 20
    const later = [...weekdays, ...[16, 17, 18, 21].map((n) => day(2026, 12, n))];
    expect(result(later, local(2026, 12, 21, 20))).toEqual({ current: 11, best: 11, todayDone: true });
  });

  it('la racha de ayer sigue viva hoy aunque falten 2 días, y se rompe al tercero', () => {
    const last = [day(2026, 12, 1)];
    expect(result(last, local(2026, 12, 4, 9))).toMatchObject({ current: 1, todayDone: false });
    expect(result(last, local(2026, 12, 5, 9))).toMatchObject({ current: 0, best: 1 });
  });
});

describe('subrachas de gramática y vocabulario', () => {
  const now = local(2026, 3, 11, 20);
  const tests = [
    day(2026, 3, 9, 12, 0, { id: 'a', kind: 'rs' }),
    day(2026, 3, 10, 12, 0, { id: 'b', kind: 'select' }),
    day(2026, 3, 11, 12, 0, { id: 'c', kind: 'nn' }),
  ];

  it('cada parte cuenta solo sus tests; la racha general, todos', () => {
    expect(streak(tests, now)).toMatchObject({ current: 3, todayDone: true });
    expect(areaStreak(tests, 'grammar', now)).toMatchObject({ current: 2, todayDone: true });
    expect(areaStreak(tests, 'vocabulary', now)).toMatchObject({ current: 1, todayDone: false });
  });

  it('todos los tipos de test pertenecen a una de las dos partes', () => {
    const kinds = ['select', 'write', 'rs', 'pv', 'cl', 'gm', 'nn'] as const;
    for (const kind of kinds) {
      const one = [day(2026, 3, 11, 12, 0, { id: kind, kind })];
      expect(areaStreak(one, 'grammar', now).current + areaStreak(one, 'vocabulary', now).current).toBe(1);
    }
  });

  it('un test corto tampoco cuenta para la subracha', () => {
    const short = [day(2026, 3, 11, 12, 0, { id: 's', kind: 'pv', done: 5 })];
    expect(areaStreak(short, 'grammar', now)).toMatchObject({ current: 0, todayDone: false });
  });
});
