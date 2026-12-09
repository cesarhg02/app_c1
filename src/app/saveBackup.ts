// Guardar la copia de seguridad: menú «Compartir» en iPhone/iPad, descarga en el resto.
// Al terminar apunta la fecha como preferencia «last-backup» (no es historial).
import { storage } from '../storage';

/** En iPhone y iPad, una app instalada puede no guardar descargas: se usa el menú «Compartir». */
const isApple = (): boolean => /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

export type SaveOutcome = 'shared' | 'downloaded' | 'cancelled';

export const LAST_BACKUP_PREF = 'last-backup';

export async function saveBackup(): Promise<SaveOutcome> {
  const name = `c1-practice-${new Date().toLocaleDateString('sv-SE')}.json`;
  // La fecha es la de la exportación: un test guardado mientras el menú está abierto sigue contando como nuevo.
  const exportedAt = Date.now();
  const content = await storage.exportData();
  const done = async (outcome: SaveOutcome): Promise<SaveOutcome> => {
    await storage.setPref(LAST_BACKUP_PREF, String(exportedAt));
    return outcome;
  };
  if (isApple()) {
    const files = [new File([content], name, { type: 'application/json' })];
    if (navigator.canShare?.({ files })) {
      try {
        await navigator.share({ files });
        return done('shared');
      } catch (error) {
        // Cerrar el menú no es un fallo; con cualquier otro error se intenta la descarga.
        if ((error as Error).name === 'AbortError') return 'cancelled';
      }
    }
  }
  const url = URL.createObjectURL(new Blob([content], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  // Algunos navegadores empiezan la descarga después del clic.
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return done('downloaded');
}
