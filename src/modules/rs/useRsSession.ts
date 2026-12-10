import { useState } from 'react';
import type { RsType } from '../../data/rs';
import { rsGen, type RsItem } from '../../engine/rs';
import type { TestRecord } from '../../storage/types';
import { shuffle } from '../prepositions/testReducer';
import { answered, isOver, reviewItems, rsReducer, startRs, toRsRecord, type RsMissed, type RsScope, type RsState } from './rsReducer';
import { useSavedSelection } from '../../app/useSavedSelection';

export interface RsResult {
  record: TestRecord;
  fails: RsMissed[];
}

export function useRsSession(onSave: (record: TestRecord) => void) {
  const [types, setTypes] = useState<Record<RsType, boolean>>({ s: true, q: true, c: true });
  const saved = useSavedSelection<RsType>('rs-types', ['s', 'q', 'c'], setTypes);
  const [size, setSize] = useState(20);
  const [run, setRun] = useState<RsState | null>(null);
  const [result, setResult] = useState<RsResult | null>(null);
  const [draft, setDraft] = useState('');

  const begin = (items: RsItem[], scope: RsScope) => {
    setResult(null);
    setDraft('');
    setRun(startRs(items, scope));
  };

  const finish = (state: RsState, complete: boolean) => {
    const record = toRsRecord(state, complete);
    setRun(null);
    setResult({ record, fails: state.fails });
    onSave(record);
  };

  const selected = (Object.keys(types) as RsType[]).filter((k) => types[k]);

  return {
    types, size, run, result, draft, setDraft, setSize,
    toggleType: (k: RsType) => setTypes((t) => ({ ...t, [k]: !t[k] })),
    start() { if (!selected.length) return;
      saved.save(types);
      begin(rsGen(size, selected), 'rsset'); },
    check: () => setRun((s) => s && rsReducer(s, { type: 'check', answer: draft })),
    pass: () => setRun((s) => s && rsReducer(s, { type: 'check', answer: '', pass: true })),
    next() {
      if (!run?.done) return;
      const state = rsReducer(run, { type: 'next' });
      setDraft('');
      if (isOver(state)) finish(state, true);
      else setRun(state);
    },
    stop() {
      if (!run) return;
      if (!answered(run)) setRun(null);
      else finish(run, false);
    },
    /** Recupera el test que quedó a medias al cerrarse la app. */
    restore(state: RsState, text: string) {
      setRun(state);
      setDraft(text);
    },
    /** Abandona el test en curso sin guardar nada. */
    discard: () => setRun(null),
    retry() { if (result) begin(shuffle(reviewItems(result.fails)), 'rsreview'); },
    /** Otro test como el que se acaba de terminar: mismos tipos y mismas frases. */
    again() { if (result && selected.length) begin(rsGen(result.record.total, selected), 'rsset'); },
    clearResult: () => setResult(null),
  };
}

export type RsSession = ReturnType<typeof useRsSession>;
