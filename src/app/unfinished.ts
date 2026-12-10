// Ejercicios a medias que se recuperan al abrir la app. Lo leído del dispositivo se comprueba
// entero: algo a medio escribir o de una versión anterior no puede romper la pantalla.
import type { ColState } from '../modules/collocations/colReducer';
import type { NnState } from '../modules/nn/nnReducer';
import { cardById, slotsOf } from '../modules/prepositions/cards';
import type { TestState } from '../modules/prepositions/testReducer';
import type { PvState } from '../modules/pv/pvReducer';
import type { RsState } from '../modules/rs/rsReducer';
import { RULES, W3 } from '../data/nn';
import { TYPES as PV_TYPES } from '../data/pv';
import { TYPES as RS_TYPES } from '../data/rs';
import type { Storage } from '../storage/localStorage';
import type { TestRecord } from '../storage/types';
import type { Part } from './modules';

export interface UnfinishedStates {
  prep: TestState;
  cl: ColState;
  gm: ColState;
  nn: NnState;
  pv: PvState;
  rs: RsState;
}

export interface Unfinished<P extends Part> {
  run: UnfinishedStates[P];
  /** Lo escrito sin corregir */
  draft: string;
}

export type AllUnfinished = { [P in Part]?: Unfinished<P> };

type Obj = Record<string, unknown>;
type Check = (x: unknown) => boolean;

const isObject = (x: unknown): x is Obj => typeof x === 'object' && x !== null && !Array.isArray(x);
const str: Check = (x) => typeof x === 'string';
const bool: Check = (x) => typeof x === 'boolean';
const num: Check = (x) => Number.isFinite(x);
const list = (item: Check): Check => (x) => Array.isArray(x) && x.every(item);
const record = (value: Check): Check => (x) => isObject(x) && Object.values(x).every(value);
const oneOf = (...values: string[]): Check => (x) => values.includes(x as string);
const shape = (fields: Record<string, Check>): Check => (x) => isObject(x) && Object.entries(fields).every(([key, check]) => check(x[key]));
/** Posición dentro de una lista que aún no se ha acabado. */
const position = (i: unknown, items: unknown): boolean => Number.isInteger(i) && Array.isArray(items) && (i as number) >= 0 && (i as number) < items.length;

const card: Check = (x) => typeof x === 'string' && cardById.has(x);

function isCards(x: unknown): boolean {
  const fields = shape({
    id: str, at: num, kind: oneOf('select', 'write'), scope: oneOf('full', 'sample', 'review'), cats: list(str),
    queue: list(card), hit: list(card), miss: list(card), wrong: record(str), picks: list(str), done: bool, ok: bool,
  });
  if (!fields(x)) return false;
  const s = x as Obj;
  if (!position(s.i, s.queue)) return false;
  const slots = slotsOf(cardById.get((s.queue as string[])[s.i as number])!).length;
  return Number.isInteger(s.g) && (s.g as number) >= 0 && (s.g as number) <= slots;
}

const run = { id: str, at: num, ok: num, ko: num, done: bool, correct: bool, rseen: record(num), rfail: record(num) };
const runs = list(shape({ t: str, b: bool }));

/** Frases de un módulo y sus falladas, que llevan además lo respondido. */
const sentences = (item: Record<string, Check>): Record<string, Check> => ({
  items: list(shape(item)),
  fails: list(shape({ ...item, you: str })),
});

const col = (id: 'cl' | 'gm'): Check =>
  shape({
    ...run, module: oneOf(id), mode: oneOf('pick', 'type'), scope: oneOf(`${id}pick`, `${id}type`, `${id}review`), ans: str,
    ...sentences({ sent: str, lab: str, model: str, forms: list(str), verbs: list(str) }),
  });

/** Las pantallas buscan estos valores en sus tablas: uno desconocido las rompería. */
const keyOf = (table: object): Check => (x) => typeof x === 'string' && Object.hasOwn(table, x);
const word = oneOf(...W3);
const optional = (check: Check): Check => (x) => x === undefined || check(x);

const CHECKS: Record<Part, Check> = {
  prep: isCards,
  cl: col('cl'),
  gm: col('gm'),
  nn: shape({
    ...run, mode: oneOf('pick', 'spot'), scope: oneOf('nnpick', 'nnspot', 'nnreview'), ans: (x) => x === null || str(x),
    ...sentences({ a: word, r: keyOf(RULES), s: str, lab: str, ok: optional(bool), shown: optional(word) }),
  }),
  pv: shape({
    ...run, scope: oneOf('pvset', 'pvreview'), types: list(keyOf(PV_TYPES)), ans: str, warn: (x) => x === null || str(x),
    ...sentences({ ty: keyOf(PV_TYPES), lab: str, d: str, frame: str, model: str, parts: runs, acc: list(str), rules: list(str), also: str }),
  }),
  rs: shape({
    ...run, scope: oneOf('rsset', 'rsreview'), types: list(keyOf(RS_TYPES)), ans: str,
    ...sentences({ ty: keyOf(RS_TYPES), who: str, d: str, frame: str, model: str, parts: list(runs), acc: list(str), rules: list(str), also: str }),
  }),
};

/** Hay algo que perder: una respuesta dada o texto escrito. Es lo mismo que pide confirmar al salir. */
export function hasProgress(state: UnfinishedStates[Part], draft: string): boolean {
  if (state.i > 0 || draft.trim() !== '') return true;
  return 'picks' in state ? state.picks.length > 0 : state.done;
}

/** null si no sirve para continuar o si ese test ya está en el historial. */
export function readUnfinished<P extends Part>(part: P, data: unknown, history: readonly TestRecord[]): Unfinished<P> | null {
  if (!isObject(data) || typeof data.draft !== 'string' || !CHECKS[part](data.run)) return null;
  const state = data.run as UnfinishedStates[P];
  if ('items' in state && !position(state.i, state.items)) return null;
  if (history.some((test) => test.id === state.id)) return null;
  return { run: state, draft: data.draft };
}

/** Los ejercicios a medias de todos los módulos. Los que ya no sirven se quitan del dispositivo. */
export async function loadUnfinished(
  storage: Pick<Storage, 'loadUnfinished' | 'removeUnfinished'>,
  history: readonly TestRecord[],
): Promise<AllUnfinished> {
  const found: Partial<Record<Part, unknown>> = {};
  for (const part of Object.keys(CHECKS) as Part[]) {
    const data = await storage.loadUnfinished(part);
    if (data === null) continue;
    const saved = readUnfinished(part, data, history);
    if (saved) found[part] = saved;
    else await storage.removeUnfinished(part);
  }
  return found as AllUnfinished;
}
