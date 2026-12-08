// Los seis módulos: nombre, color y qué tipos de test del historial les pertenecen.
import type { Kind } from '../storage/types';

export type Part = 'prep' | 'cl' | 'gm' | 'nn' | 'pv' | 'rs';

export const MODULES: Record<Part, { title: string; section: 'Grammar' | 'Vocabulary'; color: string; kinds: Kind[] }> = {
  rs: { title: 'Reported speech', section: 'Grammar', color: 'var(--rs)', kinds: ['rs'] },
  pv: { title: 'Passive', section: 'Grammar', color: 'var(--pv)', kinds: ['pv'] },
  nn: { title: 'No / none / not', section: 'Grammar', color: 'var(--nn)', kinds: ['nn'] },
  prep: { title: 'Dependent prepositions', section: 'Vocabulary', color: 'var(--v)', kinds: ['select', 'write'] },
  cl: { title: 'Make / get / do', section: 'Vocabulary', color: 'var(--cl)', kinds: ['cl'] },
  gm: { title: 'Give / make', section: 'Vocabulary', color: 'var(--gm)', kinds: ['gm'] },
};
