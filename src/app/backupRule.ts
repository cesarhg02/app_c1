// Cuándo recordar la copia de seguridad: han pasado 14 días o 20 tests desde la última copia.
// La fecha de la última copia es una preferencia («last-backup», en milisegundos), no historial.

export const BACKUP_DAYS = 14;
export const BACKUP_TESTS = 20;
const DAY = 24 * 60 * 60 * 1000;

/** Preferencia → fecha. Lo que no sea una fecha pasada válida cuenta como «nunca». */
export function parseBackupDate(value: string | null, now: number): number | null {
  const ms = Number(value);
  return value !== null && value !== '' && Number.isFinite(ms) && ms > 0 && ms <= now ? ms : null;
}

/**
 * @param testDates inicio (ms) de cada test guardado
 * @param lastBackup fecha de la última copia, o null si no hay
 * Sin copia, los días cuentan desde el primer test. Si no hay tests nuevos desde la última copia,
 * no hay nada que proteger y no se recuerda.
 */
export function backupDue(testDates: readonly number[], lastBackup: number | null, now: number): boolean {
  if (testDates.length === 0) return false;
  const fresh = lastBackup === null ? testDates.length : testDates.filter((at) => at > lastBackup).length;
  if (fresh === 0) return false;
  const since = lastBackup ?? testDates.reduce((first, at) => Math.min(first, at), Infinity);
  return fresh >= BACKUP_TESTS || now - since >= BACKUP_DAYS * DAY;
}
