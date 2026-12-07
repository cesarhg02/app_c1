/** Tipo de test. Los cinco últimos llegarán con sus módulos. */
export type Kind = 'select' | 'write' | 'rs' | 'pv' | 'cl' | 'gm' | 'nn';

/**
 * Frase fallada de un módulo de frases. cl, gm y nn guardan s y lab;
 * rs y pv guardan d y who.
 */
export interface Fail {
  /** Respuesta correcta */
  a: string;
  /** Lo que se respondió; vacío si fue "Don't know" */
  you: string;
  s?: string;
  lab?: string;
  d?: string;
  who?: string;
}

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
  /* Solo en los módulos de frases */
  fails?: Fail[];
  /** Collocation o regla → veces vista */
  rseen?: Record<string, number>;
  /** Collocation o regla → veces fallada */
  rfail?: Record<string, number>;
}
