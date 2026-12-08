// Estado de la app: qué pantalla se ve, ajustes de la práctica e historial.
import { useEffect, useState } from 'react';
import { History } from '../history/History';
import { ColView } from '../modules/collocations/ColView';
import { COL, type ColId } from '../modules/collocations/config';
import { ColHelp } from '../modules/collocations/help';
import { useColSession, type ColSession } from '../modules/collocations/useColSession';
import { NnHelp } from '../modules/nn/help';
import { NnView } from '../modules/nn/NnView';
import { useNnSession } from '../modules/nn/useNnSession';
import type { Cat } from '../modules/prepositions/cards';
import { Done } from '../modules/prepositions/Done';
import { PrepHelp } from '../modules/prepositions/help';
import { Home } from '../modules/prepositions/Home';
import { pickIds, startTest, toRecord, type Mode, type Scope, type TestState } from '../modules/prepositions/testReducer';
import { TestView } from '../modules/prepositions/TestView';
import { WordList } from '../modules/prepositions/WordList';
import { storage, type Kind, type TestRecord } from '../storage';
import { PvHelp } from '../modules/pv/help';
import { PvView } from '../modules/pv/PvView';
import { usePvSession } from '../modules/pv/usePvSession';
import { RsHelp } from '../modules/rs/help';
import { RsView } from '../modules/rs/RsView';
import { useRsSession } from '../modules/rs/useRsSession';
import { Crumbs } from './Crumbs';
import { HelpModal } from './HelpModal';
import { Hub, type Part } from './Hub';

type View =
  | { name: 'hub' }
  | { name: 'prep' }
  | { name: 'list' }
  | { name: 'history' }
  | { name: 'col'; id: ColId }
  | { name: 'nn' }
  | { name: 'pv' }
  | { name: 'rs' }
  | { name: 'test'; test: TestState }
  | { name: 'done'; record: TestRecord };

const SAVED = 'History saved in this browser only.';
const NOT_SAVED = 'Could not save on this device; recent results are kept only while the app stays open.';

export function App() {
  const [view, setView] = useState<View>({ name: 'hub' });
  const [tests, setTests] = useState<TestRecord[]>([]);
  const [note, setNote] = useState(SAVED);
  const [mode, setMode] = useState<Mode>('select');
  const [historyKind, setHistoryKind] = useState<Kind | null>(null);
  const [sel, setSel] = useState<Record<Cat, boolean>>({ v: true, n: true, a: true });
  const [size, setSize] = useState(0);
  const [help, setHelp] = useState<'prep' | 'nn' | 'pv' | 'rs' | ColId | null>(null);

  const saveRecord = (record: TestRecord) => {
    void storage.saveTest(record).then(async (ok) => {
      setNote(ok ? SAVED : NOT_SAVED);
      setTests(await storage.loadTests());
    });
  };

  const sessions: Record<ColId, ColSession> = {
    cl: useColSession(COL.cl, saveRecord),
    gm: useColSession(COL.gm, saveRecord),
  };
  const nn = useNnSession(saveRecord);
  const pv = usePvSession(saveRecord);
  const rs = useRsSession(saveRecord);

  useEffect(() => {
    void storage.loadTests().then(setTests);
    void storage.getPref('prep-mode').then((m) => {
      if (m === 'write') setMode('write');
    });
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [view.name]);

  const go = (name: 'hub' | 'prep' | 'list' | 'history') => setView({ name } as View);

  const changeMode = (m: Mode) => {
    setMode(m);
    void storage.setPref('prep-mode', m);
  };

  const begin = (ids: string[], scope: Scope, kind: Mode) => setView({ name: 'test', test: startTest(ids, scope, kind) });

  const finish = (final: TestState, complete: boolean) => {
    const record = toRecord(final, complete);
    setView({ name: 'done', record });
    saveRecord(record);
  };

  // Un test a medias se retoma; la pantalla de resultado, no.
  const open = (part: Part) => {
    if (part === 'prep') return go('prep');
    if (part === 'nn') {
      nn.clearResult();
      return setView({ name: 'nn' });
    }
    if (part === 'pv') {
      pv.clearResult();
      return setView({ name: 'pv' });
    }
    if (part === 'rs') {
      rs.clearResult();
      return setView({ name: 'rs' });
    }
    sessions[part].clearResult();
    setView({ name: 'col', id: part });
  };

  if (view.name === 'test') {
    return <TestView key={view.test.id} initial={view.test} onFinish={finish} onDiscard={() => go('prep')} />;
  }

  const leave = () => go('hub');
  const noop = () => {};
  if (view.name === 'col' && sessions[view.id].run) return <ColView session={sessions[view.id]} tests={tests} onHelp={noop} onLater={leave} />;
  if (view.name === 'nn' && nn.run) return <NnView session={nn} tests={tests} onHelp={noop} onLater={leave} />;
  if (view.name === 'pv' && pv.run) return <PvView session={pv} tests={tests} onHelp={noop} onLater={leave} />;
  if (view.name === 'rs' && rs.run) return <RsView session={rs} tests={tests} onHelp={noop} onLater={leave} />;

  const home = { label: 'Home', onClick: () => go('hub') };
  const prepLabel = 'Vocabulary · Dependent prepositions';
  const crumbs =
    view.name === 'hub'
      ? []
      : view.name === 'history'
        ? [home, { label: 'History' }]
        : view.name === 'list'
          ? [home, { label: prepLabel, onClick: () => go('prep') }, { label: 'Word list' }]
          : view.name === 'col'
            ? [home, { label: `Vocabulary · ${COL[view.id].title}` }]
            : view.name === 'nn'
              ? [home, { label: 'Grammar · No / none / not' }]
              : view.name === 'pv'
                ? [home, { label: 'Grammar · Passive' }]
                : view.name === 'rs'
                  ? [home, { label: 'Grammar · Reported speech' }]
                : [home, { label: prepLabel }];

  return (
    <>
      <div className="wrap">
        <header>
          <div>
            <h1 id="appTitle">C1 English practice</h1>
            <p id="appSub">Grammar and vocabulary</p>
          </div>
          <button className="hbtn" id="toHist" aria-pressed={view.name === 'history'} onClick={() => go('history')}>
            History
          </button>
        </header>
        <Crumbs items={crumbs} />
        {view.name === 'hub' && <Hub tests={tests} onOpen={open} />}
        {view.name === 'col' && <ColView session={sessions[view.id]} tests={tests} onHelp={() => setHelp(view.id)} onLater={leave} />}
        {view.name === 'nn' && <NnView session={nn} tests={tests} onHelp={() => setHelp('nn')} onLater={leave} />}
        {view.name === 'pv' && <PvView session={pv} tests={tests} onHelp={() => setHelp('pv')} onLater={leave} />}
        {view.name === 'rs' && <RsView session={rs} tests={tests} onHelp={() => setHelp('rs')} onLater={leave} />}
        {view.name === 'prep' && (
          <Home
            mode={mode}
            sel={sel}
            size={size}
            tests={tests}
            onMode={changeMode}
            onToggleCat={(k) => setSel((s) => ({ ...s, [k]: !s[k] }))}
            onSize={setSize}
            onStart={() => begin(pickIds(sel, size), size ? 'sample' : 'full', mode)}
            onWordList={() => go('list')}
            onHelp={() => setHelp('prep')}
          />
        )}
        {view.name === 'done' && (
          <Done
            record={view.record}
            onRetry={() => begin(view.record.failed, 'review', view.record.kind as Mode)}
            onHome={() => go('prep')}
          />
        )}
        {view.name === 'list' && <WordList />}
        {view.name === 'history' && (
          <History tests={tests} kind={historyKind ?? mode} onKind={setHistoryKind} note={note} />
        )}
      </div>
      {help && (
        <HelpModal title={help === 'prep' ? 'Dependent prepositions' : help === 'nn' ? 'No / none / not' : help === 'pv' ? 'Passive' : help === 'rs' ? 'Reported speech' : COL[help].title} onClose={() => setHelp(null)}>
          {help === 'prep' ? <PrepHelp /> : help === 'nn' ? <NnHelp /> : help === 'pv' ? <PvHelp /> : help === 'rs' ? <RsHelp /> : <ColHelp mod={COL[help]} />}
        </HelpModal>
      )}
    </>
  );
}
