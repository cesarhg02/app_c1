// Los seis módulos: nombre, color y qué tipos de test del historial les pertenecen.
import { L, t } from '../i18n';
import type { Kind } from '../storage/types';

export type Part = 'prep' | 'cl' | 'gm' | 'nn' | 'pv' | 'rs';

export const MODULES: Record<Part, { title: string; section: string; color: string; kinds: Kind[] }> = {
  rs: { get title() { return L("Reported speech", "Estilo indirecto"); }, get section() { return t('grammar'); }, color: 'var(--rs)', kinds: ['rs'] },
  pv: { get title() { return L("Passive", "Pasiva"); }, get section() { return t('grammar'); }, color: 'var(--pv)', kinds: ['pv'] },
  nn: { get title() { return L("No / none / not", "No / none / not"); }, get section() { return t('grammar'); }, color: 'var(--nn)', kinds: ['nn'] },
  prep: { get title() { return L("Dependent prepositions", "Preposiciones dependientes"); }, get section() { return t('vocabulary'); }, color: 'var(--v)', kinds: ['select', 'write'] },
  cl: { get title() { return L("Make / get / do", "Make / get / do"); }, get section() { return t('vocabulary'); }, color: 'var(--cl)', kinds: ['cl'] },
  gm: { get title() { return L("Give / make", "Give / make"); }, get section() { return t('vocabulary'); }, color: 'var(--gm)', kinds: ['gm'] },
};
