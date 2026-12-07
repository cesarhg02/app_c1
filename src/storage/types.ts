/** Tipo de test. Los cinco últimos llegarán con sus módulos. */
export type Kind = 'select' | 'write' | 'rs' | 'pv' | 'cl' | 'gm' | 'nn';

/** Registro de un test, con los mismos campos que en el artefacto. */
export interface TestRecord {
  /** 't' + marca de tiempo de inicio */
  id: string;
  kind: Kind;
  /** full, sample, review… */
  scope: string;
  /** Inicio del test (ms desde epoch) */
  at: number;
  cats: string[];
  total: number;
  done: number;
  ok: number;
  ko: number;
  /** Duración en ms */
  ms: number;
  complete: boolean;
  /** Ids falladas */
  failed: string[];
  /** Id fallada → lo que se respondió */
  wrong: Record<string, string>;
  /** Ids respondidas */
  seen: string[];
  /* Los rellenarán los módulos de frases */
  fails?: unknown[];
  rseen?: unknown;
  rfail?: unknown;
}
