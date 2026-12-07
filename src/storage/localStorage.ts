import type { Fail, Kind, TestRecord } from './types';

/** Lo único que se necesita del almacén; localStorage lo cumple. */
export interface KeyValue {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export const TESTS_KEY = 'c1.tests';
export const BACKUP_KEY = 'c1.tests.bak';
export const PREF_PREFIX = 'c1.pref.';
const VERSION = 1;

export interface Storage {
  /** Tests guardados, del más antiguo al más reciente. */
  loadTests(): Promise<TestRecord[]>;
  /** Guarda o sustituye (por id). Devuelve false si no se ha podido escribir en el dispositivo. */
  saveTest(test: TestRecord): Promise<boolean>;
  getPref(name: string): Promise<string | null>;
  setPref(name: string, value: string): Promise<void>;
}

const KINDS: readonly Kind[] = ['select', 'write', 'rs', 'pv', 'cl', 'gm', 'nn'];

const isObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const num = (x: unknown): number => (typeof x === 'number' && Number.isFinite(x) ? x : 0);
const strings = (x: unknown): string[] => (Array.isArray(x) ? x.filter((v): v is string => typeof v === 'string') : []);

const text = (x: unknown): string => (typeof x === 'string' ? x : '');

const counts = (x: unknown): Record<string, number> =>
  isObject(x)
    ? Object.fromEntries(Object.entries(x).filter((e): e is [string, number] => Number.isFinite(e[1])))
    : {};

function fails(x: unknown): Fail[] {
  if (!Array.isArray(x)) return [];
  return x.filter(isObject).map((f) => {
    const fail: Fail = { a: text(f.a), you: text(f.you) };
    for (const k of ['s', 'lab', 'd', 'who'] as const) {
      const v = f[k];
      if (typeof v === 'string') fail[k] = v;
    }
    return fail;
  });
}

/** Valida un registro leído; devuelve null si no es utilizable. */
function normalize(x: unknown): TestRecord | null {
  if (!isObject(x) || typeof x.id !== 'string' || !Number.isFinite(x.at)) return null;
  if (!KINDS.includes(x.kind as Kind)) return null;
  const wrong: Record<string, string> = {};
  if (isObject(x.wrong)) {
    for (const [k, v] of Object.entries(x.wrong)) if (typeof v === 'string') wrong[k] = v;
  }
  return {
    ...(x as object),
    id: x.id,
    kind: x.kind as Kind,
    scope: typeof x.scope === 'string' ? x.scope : 'full',
    at: x.at as number,
    cats: strings(x.cats),
    total: num(x.total),
    done: num(x.done),
    ok: num(x.ok),
    ko: num(x.ko),
    ms: num(x.ms),
    complete: x.complete === true,
    failed: strings(x.failed),
    wrong,
    seen: strings(x.seen),
    ...('fails' in x && { fails: fails(x.fails) }),
    ...('rseen' in x && { rseen: counts(x.rseen) }),
    ...('rfail' in x && { rfail: counts(x.rfail) }),
  };
}

const idOf = (x: unknown): unknown => (isObject(x) ? x.id : undefined);
const atOf = (x: unknown): number => (isObject(x) ? num(x.at) : 0);

type Stored =
  /** Se puede leer y escribir */
  | { state: 'ok'; tests: unknown[] }
  /** Contenido ilegible: se copia aparte antes de sobrescribirlo */
  | { state: 'corrupt'; raw: string }
  /** No se puede leer, o es de una versión más nueva: no se toca */
  | { state: 'locked' };

/**
 * @param backend devuelve el almacén; se llama dentro de try porque el simple acceso
 * a localStorage puede lanzar (modo privado, almacenamiento bloqueado).
 */
export function createLocalStorage(backend: () => KeyValue): Storage {
  /** Registros que no se pudieron escribir: se conservan mientras la app siga abierta. */
  const unsaved = new Map<string, TestRecord>();
  const prefs = new Map<string, string>();

  function read(): Stored {
    let raw: string | null;
    try {
      raw = backend().getItem(TESTS_KEY);
    } catch {
      return { state: 'locked' };
    }
    if (raw === null) return { state: 'ok', tests: [] };
    try {
      const data: unknown = JSON.parse(raw);
      if (isObject(data) && typeof data.v === 'number' && data.v > VERSION) return { state: 'locked' };
      if (isObject(data) && data.v === VERSION && Array.isArray(data.tests)) return { state: 'ok', tests: data.tests };
    } catch {
      // cae al estado corrupt
    }
    return { state: 'corrupt', raw };
  }

  /** Une lo guardado con lo pendiente (manda lo pendiente) y ordena por fecha. */
  function merge(stored: unknown[]): unknown[] {
    return stored
      .filter((t) => !unsaved.has(idOf(t) as string))
      .concat([...unsaved.values()])
      .sort((a, b) => atOf(a) - atOf(b));
  }

  return {
    async loadTests() {
      const stored = read();
      return merge(stored.state === 'ok' ? stored.tests : [])
        .map(normalize)
        .filter((t): t is TestRecord => t !== null);
    },

    async saveTest(test) {
      unsaved.set(test.id, test);
      const stored = read();
      if (stored.state === 'locked') return false;
      try {
        // Si la copia de seguridad falla, se lanza y el original queda intacto.
        if (stored.state === 'corrupt') backend().setItem(BACKUP_KEY, stored.raw);
        const tests = merge(stored.state === 'ok' ? stored.tests : []);
        backend().setItem(TESTS_KEY, JSON.stringify({ v: VERSION, tests }));
      } catch {
        return false;
      }
      unsaved.clear();
      return true;
    },

    async getPref(name) {
      const pending = prefs.get(name);
      if (pending !== undefined) return pending;
      try {
        return backend().getItem(PREF_PREFIX + name);
      } catch {
        return null;
      }
    },

    async setPref(name, value) {
      try {
        backend().setItem(PREF_PREFIX + name, value);
        prefs.delete(name);
      } catch {
        prefs.set(name, value);
      }
    },
  };
}
