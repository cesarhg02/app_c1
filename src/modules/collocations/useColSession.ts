// Estado de un módulo de collocations: ajustes, test en curso y resultado.
// Vive en App, así que un test a medias se conserva al visitar otras pantallas.
import { useEffect, useState } from 'react';
import type { Sentence, VerbSelection } from '../../engine/col';
import { storage, type TestRecord } from '../../storage';
import {
  colReducer,
  isOver,
  reviewItems,
  startCol,
  toColRecord,
  type ColMode,
  type ColScope,
  type ColState,
  type Missed,
} from './colReducer';
import type { ColModule } from './config';
import { shuffle } from '../prepositions/testReducer';
import { useSavedSelection } from '../../app/useSavedSelection';

export interface ColResult {
  record: TestRecord;
  mode: ColMode;
  fails: Missed[];
}

export function useColSession(mod: ColModule, onSave: (record: TestRecord) => void) {
  const [mode, setMode] = useState<ColMode>('pick');
  const [verbs, setVerbs] = useState<VerbSelection>(() => Object.fromEntries(mod.verbs.map((v) => [v, true])));
  const [size, setSize] = useState(20);
  const saved = useSavedSelection(`${mod.id}-verbs`, mod.verbs, setVerbs);
  const [run, setRun] = useState<ColState | null>(null);
  const [result, setResult] = useState<ColResult | null>(null);
  // Lo escrito sin corregir; aquí para que «Finish later» no lo pierda.
  const [draft, setDraft] = useState('');

  useEffect(() => {
    void storage.getPref(`${mod.id}-mode`).then((m) => {
      if (m === 'type') setMode('type');
    });
  }, [mod.id]);

  const begin = (items: Sentence[], scope: ColScope, m: ColMode) => {
    setResult(null);
    setDraft('');
    setRun(startCol(mod.id, m, items, scope));
  };

  const finish = (state: ColState, complete: boolean) => {
    const record = toColRecord(state, complete);
    setRun(null);
    setResult({ record, mode: state.mode, fails: state.fails });
    onSave(record);
  };

  return {
    mod,
    mode,
    verbs,
    size,
    run,
    result,
    draft,
    setDraft,
    setSize,
    changeMode(m: ColMode) {
      setMode(m);
      void storage.setPref(`${mod.id}-mode`, m);
    },
    toggleVerb: (v: string) => setVerbs((s) => ({ ...s, [v]: !s[v] })),
    start() {
      saved.save(verbs);
      begin(mod.gen(size, verbs), `${mod.id}${mode}`, mode);
    },
    check: (answer: string | null) => setRun((s) => s && colReducer(s, { type: 'check', answer })),
    next() {
      if (!run?.done) return;
      const state = colReducer(run, { type: 'next' });
      setDraft('');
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
    restore(state: ColState, text: string) {
      setRun(state);
      setDraft(text);
    },
    /** Abandona el test en curso sin guardar nada. */
    discard: () => setRun(null),
    review(labels: readonly string[]) {
      const items = mod.pick(labels, 20);
      if (items.length) begin(items, `${mod.id}review`, mode);
    },
    retry() {
      if (result) begin(shuffle(reviewItems(result.fails)), `${mod.id}review`, result.mode);
    },
    /** Otro test como el que se acaba de terminar: mismo modo, mismos verbos y mismas frases pedidas. */
    again() {
      if (result) begin(mod.gen(result.record.total, verbs), `${mod.id}${result.mode}`, result.mode);
    },
    /** Quita la pantalla de resultado (al volver al inicio del módulo). */
    clearResult: () => setResult(null),
  };
}

export type ColSession = ReturnType<typeof useColSession>;
