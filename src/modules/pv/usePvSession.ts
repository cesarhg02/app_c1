// Estado de la voz pasiva: ajustes, test en curso y resultado.
// Vive en App, así que un test a medias se conserva al visitar otras pantallas.
// Como en el artefacto, los tipos y el tamaño elegidos no se guardan.
import { useState } from 'react';
import type { PvType } from '../../data/pv';
import { pvGen, type PvItem } from '../../engine/pv';
import type { TestRecord } from '../../storage';
import { shuffle } from '../prepositions/testReducer';
import { isOver, pvReducer, reviewItems, startPv, toPvRecord, type PvMissed, type PvScope, type PvState } from './pvReducer';
import { useSavedSelection } from '../../app/useSavedSelection';

export interface PvResult {
  record: TestRecord;
  fails: PvMissed[];
}

export function usePvSession(onSave: (record: TestRecord) => void) {
  // En el artefacto, por un descuido, solo arrancaba marcado "Have something done".
  const [types, setTypes] = useState<Record<PvType, boolean>>({ b: true, i: true, c: true });
  const saved = useSavedSelection<PvType>('pv-types', ['b', 'i', 'c'], setTypes);
  const [size, setSize] = useState(20);
  const [run, setRun] = useState<PvState | null>(null);
  const [result, setResult] = useState<PvResult | null>(null);
  /** Lo escrito en la frase actual, para no perderlo al salir de la pantalla */
  const [draft, setDraft] = useState('');

  const begin = (items: PvItem[], scope: PvScope) => {
    setResult(null);
    setDraft('');
    setRun(startPv(items, scope));
  };

  const finish = (state: PvState, complete: boolean) => {
    const record = toPvRecord(state, complete);
    setRun(null);
    setResult({ record, fails: state.fails });
    onSave(record);
  };

  const selected = (Object.keys(types) as PvType[]).filter((k) => types[k]);

  return {
    types,
    size,
    run,
    result,
    draft,
    setDraft,
    setSize,
    toggleType: (k: PvType) => setTypes((t) => ({ ...t, [k]: !t[k] })),
    start() {
      if (!selected.length) return;
      saved.save(types);
      begin(pvGen(size, selected), 'pvset');
    },
    check: () => setRun((s) => s && pvReducer(s, { type: 'check', answer: draft })),
    /** "Don't know" */
    pass: () => setRun((s) => s && pvReducer(s, { type: 'check', answer: '', pass: true })),
    next() {
      if (!run?.done) return;
      const state = pvReducer(run, { type: 'next' });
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
    restore(state: PvState, text: string) {
      setRun(state);
      setDraft(text);
    },
    /** Abandona el test en curso sin guardar nada. */
    discard: () => setRun(null),
    retry() {
      if (result) begin(shuffle(reviewItems(result.fails)), 'pvreview');
    },
    /** Otro test como el que se acaba de terminar: mismos tipos y mismas frases. */
    again() {
      if (result && selected.length) begin(pvGen(result.record.total, selected), 'pvset');
    },
    /** Quita la pantalla de resultado (al volver al inicio del módulo). */
    clearResult: () => setResult(null),
  };
}

export type PvSession = ReturnType<typeof usePvSession>;
