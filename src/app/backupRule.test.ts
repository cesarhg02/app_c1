import { describe, expect, it } from 'vitest';
import { backupDue, BACKUP_TESTS, parseBackupDate } from './backupRule';

const DAY = 24 * 60 * 60 * 1000;
const NOW = 1_800_000_000_000;
/** n tests, uno por hora, terminando hace `ago` ms */
const tests = (n: number, ago = 0) => Array.from({ length: n }, (_, i) => NOW - ago - (n - 1 - i) * 3_600_000);

describe('recordatorio de copia de seguridad', () => {
  it('sin tests no hay nada que copiar', () => {
    expect(backupDue([], null, NOW)).toBe(false);
    expect(backupDue([], NOW - 100 * DAY, NOW)).toBe(false);
  });

  it('con copia reciente y pocos tests no recuerda', () => {
    expect(backupDue(tests(5), NOW - 3 * DAY, NOW)).toBe(false);
  });

  it('recuerda al llegar a 20 tests desde la última copia, no antes', () => {
    const last = NOW - 2 * DAY;
    expect(backupDue(tests(BACKUP_TESTS - 1), last, NOW)).toBe(false);
    expect(backupDue(tests(BACKUP_TESTS), last, NOW)).toBe(true);
  });

  it('los tests anteriores a la última copia no cuentan', () => {
    const old = tests(30, 5 * DAY);
    expect(backupDue([...old, ...tests(3)], NOW - 2 * DAY, NOW)).toBe(false);
  });

  it('recuerda a los 14 días si hay algún test nuevo, no antes', () => {
    const fresh = [NOW - DAY];
    expect(backupDue(fresh, NOW - 13 * DAY, NOW)).toBe(false);
    expect(backupDue(fresh, NOW - 14 * DAY, NOW)).toBe(true);
  });

  it('pasados los 14 días sin tests nuevos no recuerda', () => {
    expect(backupDue([NOW - 40 * DAY], NOW - 20 * DAY, NOW)).toBe(false);
  });

  it('sin ninguna copia, los días cuentan desde el primer test', () => {
    expect(backupDue([NOW - 13 * DAY, NOW - DAY], null, NOW)).toBe(false);
    expect(backupDue([NOW - 14 * DAY, NOW - DAY], null, NOW)).toBe(true);
  });

  it('sin ninguna copia, 20 tests bastan', () => {
    expect(backupDue(tests(BACKUP_TESTS), null, NOW)).toBe(true);
    expect(backupDue(tests(BACKUP_TESTS - 1), null, NOW)).toBe(false);
  });

  it('la fecha guardada se lee con cuidado', () => {
    expect(parseBackupDate(String(NOW - DAY), NOW)).toBe(NOW - DAY);
    for (const bad of [null, '', 'ayer', '0', '-5', 'NaN', String(NOW + DAY)]) expect(parseBackupDate(bad, NOW)).toBeNull();
  });
});
