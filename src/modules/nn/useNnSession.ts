// Estado de No / none / not: ajustes, test en curso y resultado.
// Vive en App, así que un test a medias se conserva al visitar otras pantallas.
import { useEffect, useState } from 'react';
import { nnGen, type NnItem, type NnMode } from '../../engine/nn';
import { storage, type TestRecord } from '../../storage';
import { shuffle } from '../prepositions/testReducer';
import {
  isOver,
  nnReducer,
  reviewItems,
  startNn,
  toNnRecord,
  type NnAnswer,
  type NnMissed,
  type NnScope,
  type NnState,
} from './nnReducer';

export interface NnResult {
  record: TestRecord;
  mode: NnMode;
  fails: NnMissed[];
}

export function useNnSession(onSave: (record: TestRecord) => void) {
  const [mode, setMode] = useState<NnMode>('pick');
  const [size, setSize] = useState(20);
  const [run, setRun] = useState<NnState | null>(null);
  const [result, setResult] = useState<NnResult | null>(null);

  useEffect(() => {
    void storage.getPref('nn-mode').then((m) => {
      if (m === 'spot') setMode('spot');
    });
  }, []);

  const begin = (items: NnItem[], scope: NnScope, m: NnMode) => {
    setResult(null);
    setRun(startNn(m, items, scope));
  };

  const finish = (state: NnState, complete: boolean) => {
    const record = toNnRecord(state, complete);
    setRun(null);
    setResult({ record, mode: state.mode, fails: state.fails });
    onSave(record);
  };

  return {
    mode,
    size,
    run,
    result,
    setSize,
    changeMode(m: NnMode) {
      setMode(m);
      void storage.setPref('nn-mode', m);
    },
    start: () => begin(nnGen(size, mode), `nn${mode}`, mode),
    check: (answer: NnAnswer) => setRun((s) => s && nnReducer(s, { type: 'check', answer })),
    next() {
      if (!run?.done) return;
      const state = nnReducer(run, { type: 'next' });
      if (isOver(state)) finish(state, true);
      else setRun(state);
    },
    /** Sin ninguna respuesta se descarta; si no, se guarda como sin terminar. */
    stop() {
      if (!run) return;
      if (!run.i && !run.done) setRun(null);
      else finish(run, false);
    },
    /** Recupera el test que quedó a medias al cerrarse la app. */
    restore: (state: NnState) => setRun(state),
    /** Abandona el test en curso sin guardar nada. */
    discard: () => setRun(null),
    /** Repaso: unas tres frases por regla pendiente. */
    review(rules: readonly string[]) {
      const items = nnGen(Math.min(20, Math.max(6, rules.length * 3)), 'pick', new Set(rules));
      if (items.length) begin(items, 'nnreview', 'pick');
    },
    retry() {
      if (result) begin(shuffle(reviewItems(result.fails)), 'nnreview', result.mode);
    },
    /** Otro test como el que se acaba de terminar: mismo modo y mismas frases. */
    again() {
      if (result) begin(nnGen(result.record.total, result.mode), `nn${result.mode}`, result.mode);
    },
    /** Quita la pantalla de resultado (al volver al inicio del módulo). */
    clearResult: () => setResult(null),
  };
}

export type NnSession = ReturnType<typeof useNnSession>;
