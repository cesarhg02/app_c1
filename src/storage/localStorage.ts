import type { Fail, Kind, TestRecord } from './types';

/** Lo único que se necesita del almacén; localStorage lo cumple. */
export interface KeyValue {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  readonly length: number;
  key(index: number): string | null;
}

export const TESTS_KEY = 'c1.tests';
export const BACKUP_KEY = 'c1.tests.bak';
export const PREF_PREFIX = 'c1.pref.';
/** Ejercicios a medias, uno por módulo. No son historial y no viajan en la copia. */
export const UNFINISHED_PREFIX = 'c1.unfinished.';
/** Se sube si cambia la forma de un ejercicio a medias: los guardados con otra se ignoran. */
const UNFINISHED_VERSION = 1;
const VERSION = 1;

/** Las claves que son de esta app (el almacén se comparte con todo lo que haya en la misma dirección). */
const isOurs = (key: string): boolean =>
  key === TESTS_KEY || key === BACKUP_KEY || key.startsWith(PREF_PREFIX) || key.startsWith(UNFINISHED_PREFIX);

/**
 * ¿Este aviso del navegador (evento «storage», que llega a las OTRAS pestañas) es de un borrado
 * de datos? Fuera de los ejercicios a medias, que se quitan al terminarlos, la app solo quita
 * claves al borrarlo todo.
 */
export const isDeletion = (change: { key: string | null; newValue: string | null }): boolean =>
  change.key !== null && change.newValue === null && isOurs(change.key) && !change.key.startsWith(UNFINISHED_PREFIX);

/** ¿El aviso es de que otra pestaña ha guardado o restaurado tests? */
export const isHistoryChange = (change: { key: string | null; newValue: string | null }): boolean =>
  change.key === TESTS_KEY && change.newValue !== null;

export interface Storage {
  /** Tests guardados, del más antiguo al más reciente. */
  loadTests(): Promise<TestRecord[]>;
  /** Guarda o sustituye (por id). Devuelve false si no se ha podido escribir en el dispositivo. */
  saveTest(test: TestRecord): Promise<boolean>;
  /** El ejercicio a medias de un módulo, o null si no hay o no se puede leer. Quien lo use debe validarlo. */
  loadUnfinished(name: string): Promise<unknown>;
  /** Devuelve false si no se ha podido escribir en el dispositivo. */
  saveUnfinished(name: string, data: unknown): Promise<boolean>;
  removeUnfinished(name: string): Promise<void>;
  getPref(name: string): Promise<string | null>;
  setPref(name: string, value: string): Promise<void>;
  /** Copia de seguridad: texto con todos los tests y las preferencias. */
  exportData(): Promise<string>;
  /**
   * Suma a lo guardado lo que traiga una copia: los tests que falten (por id) y las preferencias
   * que no estén puestas. Si la copia no es válida o no se puede escribir, no cambia nada.
   */
  importData(text: string): Promise<ImportResult>;
  /**
   * Borra el historial, su copia interna y todas las preferencias de esta app, sin vuelta atrás.
   * No toca nada que no sea de la app. Devuelve false si algo no se ha podido borrar.
   */
  deleteAll(): Promise<boolean>;
}

export type ImportResult = { ok: true; added: number } | { ok: false; reason: 'invalid' | 'newer' | 'write' };

/** Marca que identifica un archivo como copia de esta app. */
const BACKUP_APP = 'c1-practice';
/** Preferencias que viajan en la copia. */
const PREF_NAMES = [
  'prep-mode', 'cl-mode', 'gm-mode', 'nn-mode', 'theme', 'lang',
  'prep-cats', 'rs-types', 'pv-types', 'cl-verbs', 'gm-verbs', 'last-backup',
] as const;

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

  const api: Storage = {
    async loadTests() {
      const stored = read();
      return merge(stored.state === 'ok' ? stored.tests : [])
        .map(normalize)
        .filter((t): t is TestRecord => t !== null);
    },

    async exportData() {
      const stored = read();
      // Los registros van tal como están guardados, sin recortar campos.
      const tests = merge(stored.state === 'ok' ? stored.tests : []);
      const saved: Record<string, string> = {};
      for (const name of PREF_NAMES) {
        const value = await api.getPref(name);
        if (value !== null) saved[name] = value;
      }
      return JSON.stringify({ app: BACKUP_APP, v: VERSION, tests, prefs: saved });
    },

    async importData(text) {
      let data: unknown;
      try {
        data = JSON.parse(text);
      } catch {
        return { ok: false, reason: 'invalid' };
      }
      if (!isObject(data) || data.app !== BACKUP_APP || typeof data.v !== 'number') return { ok: false, reason: 'invalid' };
      if (data.v > VERSION) return { ok: false, reason: 'newer' };
      // Un solo registro dañado descarta la copia entera: mejor no tocar nada que restaurar a medias.
      if (data.v !== VERSION || !Array.isArray(data.tests) || data.tests.some((t) => normalize(t) === null)) {
        return { ok: false, reason: 'invalid' };
      }

      const stored = read();
      if (stored.state === 'locked') return { ok: false, reason: 'write' };
      const current = merge(stored.state === 'ok' ? stored.tests : []);
      const known = new Set(current.map(idOf));
      const added: unknown[] = [];
      for (const test of data.tests as unknown[]) {
        if (known.has(idOf(test))) continue;
        known.add(idOf(test));
        added.push(test);
      }
      try {
        if (stored.state === 'corrupt') backend().setItem(BACKUP_KEY, stored.raw);
        const tests = current.concat(added).sort((a, b) => atOf(a) - atOf(b));
        backend().setItem(TESTS_KEY, JSON.stringify({ v: VERSION, tests }));
      } catch {
        return { ok: false, reason: 'write' };
      }
      unsaved.clear();
      if (isObject(data.prefs)) {
        for (const name of PREF_NAMES) {
          const value = data.prefs[name];
          if (typeof value === 'string' && (await api.getPref(name)) === null) await api.setPref(name, value);
        }
      }
      return { ok: true, added: added.length };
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

    async loadUnfinished(name) {
      try {
        const raw = backend().getItem(UNFINISHED_PREFIX + name);
        const saved: unknown = raw === null ? null : JSON.parse(raw);
        return isObject(saved) && saved.v === UNFINISHED_VERSION ? saved.data : null;
      } catch {
        return null;
      }
    },

    async saveUnfinished(name, data) {
      try {
        backend().setItem(UNFINISHED_PREFIX + name, JSON.stringify({ v: UNFINISHED_VERSION, data }));
        return true;
      } catch {
        return false;
      }
    },

    async removeUnfinished(name) {
      try {
        backend().removeItem(UNFINISHED_PREFIX + name);
      } catch {
        // Si no se puede quitar, al arrancar se descarta el que ya esté en el historial.
      }
    },

    async deleteAll() {
      // Lo que solo vive en memoria se olvida pase lo que pase con el dispositivo.
      unsaved.clear();
      prefs.clear();
      let store: KeyValue;
      const keys: string[] = [];
      try {
        store = backend();
        // La lista se hace antes de borrar: al borrar, las posiciones se mueven.
        for (let i = 0; i < store.length; i++) {
          const key = store.key(i);
          if (key !== null && isOurs(key)) keys.push(key);
        }
      } catch {
        return false;
      }
      let ok = true;
      for (const key of keys) {
        try {
          store.removeItem(key);
        } catch {
          ok = false;
        }
      }
      return ok;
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
  return api;
}
