// Lo que cambia entre los módulos de collocations; el resto del código es común.
// Textos, colores y formas verbales copiados del artefacto (cl.js e index.html).
import { CL_BANK } from '../../data/bank/cl';
import { GM_BANK } from '../../data/bank/gm';
import { CL_RAW, GM_RAW } from '../../data/collocations';
import { parse, type Collocation, type Sentence, type VerbForms } from '../../engine/col';
import { createGen, pickFor, readBank } from './bank';
import { L } from '../../i18n';

export type ColId = 'cl' | 'gm';

export interface ColModule {
  id: ColId;
  title: string;
  /** Color del módulo */
  color: string;
  vf: VerbForms;
  verbs: string[];
  /** Color de cada verbo y del texto sobre ese color */
  vc: Record<string, string>;
  fg: Record<string, string>;
  /** "make, get or do" */
  verbList: string;
  hubText: (n: number) => string;
  /** Ejemplos de formas en el botón del modo Write the form */
  modeExamples: string;
  /** Ejemplos de formas en la nota de Write the form */
  typeExamples: string;
  /** Final de la nota de la pantalla de inicio */
  bothNote: string;
  /** Ayuda: collocations con varios verbos y lista de formas */
  helpBoth: string;
  helpForms: string;
  /** Una por etiqueta, en el orden de los datos */
  collocations: Collocation[];
  gen: ReturnType<typeof createGen>;
  /** Frases de repaso: una por collocation */
  pick: (labels: readonly string[], n: number) => Sentence[];
}

type Spanish = Pick<ColModule, 'verbList' | 'bothNote' | 'helpForms'>;
type Definition = Omit<ColModule, 'verbs' | 'collocations' | 'gen' | 'pick'> & { raw: string; bank: string; es: Spanish };

function build({ raw, bank, es, ...def }: Definition): ColModule {
  const byLabel = new Map<string, Collocation>();
  for (const c of parse(raw)) if (!byLabel.has(c.lab)) byLabel.set(c.lab, c);
  const sentences = readBank(bank, raw, def.vf);
  const mod: ColModule = {
    ...def,
    verbs: Object.keys(def.vf),
    collocations: [...byLabel.values()],
    gen: createGen(sentences),
    pick: (labels, n) => pickFor(sentences, labels, n),
  };
  // Los textos con versión en español se leen según el idioma del momento.
  for (const key of ['verbList', 'bothNote', 'helpForms'] as const) {
    const english = def[key];
    Object.defineProperty(mod, key, { enumerable: true, get: () => L(english, es[key]) });
  }
  return mod;
}

export const COL: Record<ColId, ColModule> = {
  cl: build({
    id: 'cl',
    title: 'Make / get / do',
    color: 'var(--cl)',
    raw: CL_RAW,
    bank: CL_BANK,
    vf: {
      make: ['make', 'makes', 'made', 'made', 'making'],
      get: ['get', 'gets', 'got', 'got', 'getting'],
      do: ['do', 'does', 'did', 'done', 'doing'],
    },
    vc: { make: 'var(--v)', get: 'var(--n)', do: 'var(--a)' },
    fg: { make: '#fff', get: '#fff', do: '#1d1a10' },
    verbList: 'make, get or do',
    hubText: (n) => `${n} collocations in varied sentences: choose the verb or write its form.`,
    modeExamples: 'made, getting, done…',
    typeExamples: 'made, is getting → getting, has done → done',
    bothNote: ' A few take more than one verb (get / do some exercise): any correct one counts.',
    helpBoth: 'get / do some exercise',
    helpForms: 'make, makes, made, making; get, got (gotten is accepted too); do, does, did, done',
    es: {
      verbList: 'make, get o do',
      bothNote: ' Algunas admiten más de un verbo (get / do some exercise): vale cualquiera que sea correcto.',
      helpForms: 'make, makes, made, making; get, got (también vale gotten); do, does, did, done',
    },
  }),
  gm: build({
    id: 'gm',
    title: 'Give / make',
    color: 'var(--gm)',
    raw: GM_RAW,
    bank: GM_BANK,
    vf: {
      give: ['give', 'gives', 'gave', 'given', 'giving'],
      make: ['make', 'makes', 'made', 'made', 'making'],
    },
    vc: { give: 'var(--n)', make: 'var(--v)' },
    fg: { give: '#fff', make: '#fff' },
    verbList: 'give or make',
    hubText: (n) =>
      `${n} collocations candidates often mix up (make an apology, give a speech, give someone a refund…): choose the verb or write its form.`,
    modeExamples: 'gave, making, given…',
    typeExamples: 'gave, is making → making, has given → given',
    bothNote: ' A few take both verbs (give / make a speech): either one counts.',
    helpBoth: 'give / make a speech, give / make a presentation',
    helpForms: 'give, gives, gave, given, giving; make, made, making',
    es: {
      verbList: 'give o make',
      bothNote: ' Algunas admiten los dos verbos (give / make a speech): vale cualquiera.',
      helpForms: 'give, gives, gave, given, giving; make, made, making',
    },
  }),
};
