// Estado de la app: qué pantalla se ve, ajustes de la práctica e historial.
import { Suspense, useCallback, useEffect, useState, type ReactNode } from 'react';
import { History } from '../history/History';
import { COL, type ColId } from '../modules/collocations/config';
import { useColSession, type ColSession } from '../modules/collocations/useColSession';
import { useNnSession } from '../modules/nn/useNnSession';
import type { Cat } from '../modules/prepositions/cards';
import { pickIds, startTest, toRecord, type Mode, type Scope, type TestState } from '../modules/prepositions/testReducer';
import { onDataDeleted, onHistoryChanged, storage, type Kind, type TestRecord } from '../storage';
import { usePvSession } from '../modules/pv/usePvSession';
import { useRsSession } from '../modules/rs/useRsSession';
import { Hub, type Part, type Shortcut } from './Hub';
import { MODULES } from './modules';
import { ColView, Done, ExerciseHelp, Home, LegalScreen, NnView, PvView, RsView, TestView, WordList } from './lazyViews';
import type { HelpKey } from './ExerciseHelp';
import { LoadError, Loading } from './Loading';
import { HelpModal } from './HelpModal';
import { AppHelp } from './AppHelp';
import { BRAND } from './brand';
import { consumeStartTab } from './startTab';
import { TabBar, type Tab } from './TabBar';
import { LEVEL, useBackLayer } from './useBackLayer';
import { reviewQueue, type ReviewPart } from '../history/review';
import { shuffle } from '../modules/prepositions/testReducer';
import { Review, ROUND } from './Review';
import { Settings } from './Settings';
import { useSavedSelection } from './useSavedSelection';
import { loadUnfinished } from './unfinished';
import { useKeepUnfinished } from './useKeepUnfinished';
import { applyTheme, asTheme, type Theme } from './theme';
import { asVibration, setVibration, VIBRATION_PREF } from './vibration';
import { t, L, asLang, setLang, withLang, type Lang } from '../i18n';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { showUpdateNotice, UPDATE_CHECK_MS } from './updateRule';
import { UpdateNotice } from './UpdateNotice';
import { BackupReminder } from './BackupReminder';
import { backupDue, parseBackupDate } from './backupRule';
import { LAST_BACKUP_PREF } from './saveBackup';
import { PERSIST_PREF, requestPersistence } from '../storage/persist';
import { INSTALL_PREF, parseDismissed } from './install';
import { InstallCard } from './InstallGuide';
import { FirstUse } from './FirstUseScreens';
import type { LegalPage } from './legalTexts';
import { TestsContext } from './testsContext';
import { markFirstUseDone, needsFirstUse } from './firstUse';
import { LangPrompt } from './LangPromptDialog';
import { answerLangPrompt, browserLang, startLang } from './langPrompt';

type View =
  | { name: 'hub' }
  | { name: 'prep' }
  | { name: 'list' }
  | { name: 'history' }
  | { name: 'review' }
  | { name: 'settings' }
  | { name: 'privacy' }
  | { name: 'terms' }
  | { name: 'col'; id: ColId }
  | { name: 'nn' }
  | { name: 'pv' }
  | { name: 'rs' }
  | { name: 'test'; test: TestState }
  | { name: 'done'; record: TestRecord };


// Pestaña de los accesos directos del manifest (?tab=review). Se lee una sola vez al cargar el módulo.
const START_TAB = typeof window === 'undefined' ? null : consumeStartTab(window.location, window.history);

let updateTimer: ReturnType<typeof setInterval> | undefined;

export function App() {
  const [view, setView] = useState<View>({ name: START_TAB ?? 'hub' } as View);
  const [tests, setTests] = useState<TestRecord[]>([]);
  const [saved, setSaved] = useState(true);
  const [lang, setLangState] = useState<Lang>('en');
  const [mode, setMode] = useState<Mode>('select');
  const [historyKind, setHistoryKind] = useState<Kind | null>(null);
  const [sel, setSel] = useState<Record<Cat, boolean>>({ v: true, n: true, a: true });
  const [size, setSize] = useState(0);
  const [theme, setTheme] = useState<Theme>('system');
  const [lastBackup, setLastBackup] = useState<number | null>(null);
  // Pantallas de primer uso; null mientras no se sabe, para no enseñar la portada un instante.
  const [firstUse, setFirstUse] = useState<boolean | null>(null);
  // Ventana que recomienda el inglés (móvil en español, primera vez); null mientras no se sabe.
  const [langAsk, setLangAsk] = useState<boolean | null>(null);
  const [langAnswered, setLangAnswered] = useState(false);
  // Cuándo se cerró la tarjeta de instalar; undefined mientras no se ha leído, para que no parpadee.
  const [installDismissed, setInstallDismissed] = useState<number | null | undefined>(undefined);
  // Test de tarjetas sin terminar, en pantalla o dejado a medias.
  const [cards, setCards] = useState<TestState | null>(null);
  // Hasta que no se han leído los ejercicios a medias no se pinta ni se guarda ninguno.
  const [restored, setRestored] = useState(false);
  const savedCats = useSavedSelection<Cat>('prep-cats', ['v', 'n', 'a'], setSel);
  const [help, setHelp] = useState<HelpKey | null>(null);
  // Idioma de la ayuda general mientras está abierta (se abre en el de la app); null = cerrada.
  const [appHelp, setAppHelp] = useState<Lang | null>(null);
  // Estable: al cambiar de idioma dentro de la ayuda, el foco no debe saltar.
  const closeAppHelp = useCallback(() => setAppHelp(null), []);

  const saveRecord = (record: TestRecord) => {
    void storage.saveTest(record).then(async (ok) => {
      setSaved(ok);
      // Al guardar el primer test se pide que el navegador no borre lo guardado (una vez por dispositivo).
      if (ok) void requestPersistence(navigator.storage, { get: () => storage.getPref(PERSIST_PREF), set: (v) => storage.setPref(PERSIST_PREF, v) });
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

  // Cada ejercicio a medias se guarda según avanza, por si el móvil cierra la app.
  useKeepUnfinished('prep', cards, '', restored);
  useKeepUnfinished('cl', sessions.cl.run, sessions.cl.draft, restored);
  useKeepUnfinished('gm', sessions.gm.run, sessions.gm.draft, restored);
  useKeepUnfinished('nn', nn.run, '', restored);
  useKeepUnfinished('pv', pv.run, pv.draft, restored);
  useKeepUnfinished('rs', rs.run, rs.draft, restored);

  // Versión nueva: el aviso espera a que no haya ningún ejercicio sin terminar (ver updateRule.ts).
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      // Solo una comprobación periódica, aunque el registro se repita.
      clearInterval(updateTimer);
      if (registration) updateTimer = setInterval(() => void registration.update(), UPDATE_CHECK_MS);
    },
  });
  const updateReady = showUpdateNotice(needRefresh, {
    cardsOnScreen: view.name === 'test',
    cardsPaused: cards !== null,
    sentenceRuns: [sessions.cl.run, sessions.gm.run, nn.run, pv.run, rs.run].map((run) => run != null),
  });

  const loadTheme = () => {
    void storage.getPref('theme').then((value) => {
      setTheme(asTheme(value));
      applyTheme(asTheme(value));
    });
  };

  const loadBackupDate = () => {
    void storage.getPref(LAST_BACKUP_PREF).then((value) => setLastBackup(parseBackupDate(value, Date.now())));
  };

  const showLang = (value: Lang) => {
    setLang(value);
    setLangState(value);
  };
  // Sin idioma guardado, el del móvil (langPrompt.ts).
  const loadLang = () => {
    void storage.getPref('lang').then((value) => showLang(value === null ? browserLang() : asLang(value)));
  };

  useEffect(() => {
    void needsFirstUse(storage).then(setFirstUse, () => setFirstUse(false));
    void storage.loadTests().then(async (history) => {
      setTests(history);
      const saved = await loadUnfinished(storage, history);
      if (saved.prep) setCards(saved.prep.run);
      if (saved.cl) sessions.cl.restore(saved.cl.run, saved.cl.draft);
      if (saved.gm) sessions.gm.restore(saved.gm.run, saved.gm.draft);
      if (saved.nn) nn.restore(saved.nn.run);
      if (saved.pv) pv.restore(saved.pv.run, saved.pv.draft);
      if (saved.rs) rs.restore(saved.rs.run, saved.rs.draft);
    }).finally(() => setRestored(true));
    loadTheme();
    void startLang(storage, browserLang()).then(
      ({ lang: start, ask }) => {
        showLang(start);
        setLangAsk(ask);
      },
      () => setLangAsk(false),
    );
    loadBackupDate();
    void storage.getPref(VIBRATION_PREF).then((value) => setVibration(asVibration(value)));
    void storage.getPref(INSTALL_PREF).then((value) => setInstallDismissed(parseDismissed(value)));
    void storage.getPref('prep-mode').then((m) => {
      if (m === 'write') setMode('write');
    });
  }, []);

  // Si se borran los datos en otra pestaña, esta empieza de cero: no debe volver a guardar nada de antes.
  useEffect(() => onDataDeleted(() => window.location.reload()), []);
  // Y si otra pestaña termina un test, se recarga el historial: la racha no debe quedarse atrás.
  useEffect(() => onHistoryChanged(() => void storage.loadTests().then(setTests)), []);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [view.name]);

  const go = (name: Tab | 'prep' | 'list' | 'settings' | LegalPage) => setView({ name } as View);

  // Un test sin terminar que ya está en el historial se ha cerrado en otra pestaña: esta copia
  // sobra y, si se guardara, pisaría el resultado.
  useEffect(() => {
    const closed = new Set(tests.map((test) => test.id));
    if (cards && closed.has(cards.id)) {
      setCards(null);
      if (view.name === 'test') go('prep');
    }
    for (const session of [sessions.cl, sessions.gm, nn, pv, rs]) {
      if (session.run && closed.has(session.run.id)) session.discard();
    }
  }, [tests]);

  const changeLang = (value: Lang) => {
    showLang(value);
    void storage.setPref('lang', value);
  };

  const dismissInstall = () => {
    const now = Date.now();
    setInstallDismissed(now);
    void storage.setPref(INSTALL_PREF, String(now));
  };

  const changeMode = (m: Mode) => {
    setMode(m);
    void storage.setPref('prep-mode', m);
  };

  const begin = (ids: string[], scope: Scope, kind: Mode) => setView({ name: 'test', test: startTest(ids, scope, kind) });

  const finish = (final: TestState, complete: boolean) => {
    const record = toRecord(final, complete);
    setCards(null);
    setView({ name: 'done', record });
    saveRecord(record);
  };

  const resumeCards = () => {
    if (!cards) return go('prep');
    setView({ name: 'test', test: cards });
  };

  // Un test a medias se retoma; la pantalla de resultado, no.
  const open = (part: Part) => {
    if (part === 'prep') return resumeCards();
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

  // El «atrás» del móvil sube un nivel: módulo o pestaña → portada; lista o resultado → módulo;
  // texto legal → Ajustes.
  const sentenceSession = view.name === 'col' ? sessions[view.id] : view.name === 'nn' ? nn : view.name === 'pv' ? pv : view.name === 'rs' ? rs : null;
  const legal: LegalPage | null = view.name === 'privacy' || view.name === 'terms' ? view.name : null;
  const nested = view.name === 'list' || view.name === 'done' || legal !== null || !!sentenceSession?.result;
  const up = () => {
    if (view.name === 'list' || view.name === 'done') go('prep');
    else if (legal) go('settings');
    else if (sentenceSession?.result) sentenceSession.clearResult();
    else go('hub');
  };
  useBackLayer(LEVEL.screen, () => go('hub'), view.name !== 'hub' && firstUse === false);
  useBackLayer(LEVEL.sub, up, nested);

  // Las pantallas de ejercicio llegan en trozos aparte: mientras bajan se ve «Loading…».
  const screen = (node: ReactNode) => <LoadError><Suspense fallback={<Loading />}>{node}</Suspense></LoadError>;

  if (firstUse === null || langAsk === null || !restored) return null;
  // Va antes que el primer uso y que la tarjeta de instalar: no se pisan.
  if (langAsk) {
    return <LangPrompt onChoose={(value) => {
      showLang(value);
      setLangAsk(false);
      setLangAnswered(true);
      void answerLangPrompt(storage, value);
    }} />;
  }
  if (firstUse) {
    return <FirstUse lang={lang} onLang={changeLang} focusTitle={langAnswered} onDone={() => {
      setFirstUse(false);
      void markFirstUseDone(storage);
    }} />;
  }

  if (view.name === 'test') {
    return screen(<TestView key={view.test.id} initial={view.test} onProgress={setCards} onFinish={finish} onDiscard={() => {
      setCards(null);
      go('prep');
    }} onLater={(state) => {
      setCards(state);
      go('hub');
    }} />);
  }

  const leave = () => go('hub');
  const noop = () => {};
  if (view.name === 'col' && sessions[view.id].run) return screen(<ColView session={sessions[view.id]} tests={tests} onHelp={noop} onLater={leave} />);
  if (view.name === 'nn' && nn.run) return screen(<NnView session={nn} tests={tests} onHelp={noop} onLater={leave} />);
  if (view.name === 'pv' && pv.run) return screen(<PvView session={pv} tests={tests} onHelp={noop} onLater={leave} />);
  if (view.name === 'rs' && rs.run) return screen(<RsView session={rs} tests={tests} onHelp={noop} onLater={leave} />);

  // «Continue» de la portada: solo los ejercicios dejados a medias; al terminarlos o descartarlos desaparecen.
  const show = (part: Part) => {
    if (part === 'prep') return resumeCards();
    setView(part === 'cl' || part === 'gm' ? { name: 'col', id: part } : ({ name: part } as View));
  };
  const running = ([['cl', sessions.cl], ['gm', sessions.gm], ['nn', nn], ['pv', pv], ['rs', rs]] as const).flatMap(([part, session]): Shortcut[] => {
    const run = session.run;
    return run ? [{ part, detail: `${run.i + (run.done ? 1 : 0)} ${t('of')} ${run.items.length}`, onClick: () => show(part) }] : [];
  });
  if (cards) running.unshift({ part: 'prep', detail: `${cards.i} ${t('of')} ${cards.queue.length}`, onClick: resumeCards });
  const queue = reviewQueue(tests);
  const startReview = (part: ReviewPart, ids: string[]) => {
    if (part === 'prep') return begin(shuffle(ids).slice(0, ROUND), 'review', mode);
    if (part === 'nn') nn.review(ids);
    else sessions[part].review(ids);
    show(part);
  };

  const tab: Tab | null = view.name === 'hub' || view.name === 'review' || view.name === 'history' ? view.name : null;
  const part: Part | null = view.name === 'col' ? view.id : view.name === 'nn' || view.name === 'pv' || view.name === 'rs' ? view.name : tab || legal || view.name === 'settings' ? null : 'prep';
  const changeTheme = (value: Theme) => {
    setTheme(value);
    applyTheme(value);
    void storage.setPref('theme', value);
  };
  const title = tab ? (tab === 'hub' ? BRAND.name : t(tab === 'review' ? 'tabReview' : 'tabProgress')) : view.name === 'list' ? L("Word list", "Lista de palabras") : view.name === 'settings' ? t('settings') : legal ? t(legal) : MODULES[part!].title;

  return (
    <TestsContext value={tests}>
      <div className={tab ? 'wrap tabbed' : 'wrap'}>
        <header>
          {!tab && <button className="x" type="button" id="back" aria-label={t('back')} onClick={up}>‹</button>}
          <div>
            {part && <p className="crumb">{MODULES[part].section}{view.name === 'list' ? ` · ${MODULES[part].title}` : ''}</p>}
            <h1 id="appTitle">{title}</h1>
          </div>
          {tab && (
            <div className="headicons">
              {tab === 'hub' && (
                <button className="x gear" type="button" id="toHelp" aria-label={t('help')} aria-haspopup="dialog" onClick={() => setAppHelp(lang)}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 8.5a4.5 4.5 0 1 1 6.6 4c-1.4.75-2.1 1.7-2.1 3.2M12 20.5h.01" /></svg>
                </button>
              )}
              <button className="x gear" type="button" id="toSettings" aria-label={t('settings')} onClick={() => go('settings')}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h2M10 17h10M16 4v6M8 14v6" /></svg>
              </button>
            </div>
          )}
        </header>
        {updateReady && <UpdateNotice onUpdate={() => void updateServiceWorker(true)} />}
        <LoadError><Suspense fallback={<Loading />}>
        {view.name === 'hub' && installDismissed !== undefined && <InstallCard dismissedAt={installDismissed} hasHistory={tests.length > 0} onDismiss={dismissInstall} />}
        {view.name === 'hub' && <Hub tests={tests} shortcuts={running} pending={queue.reduce((n, q) => n + q.items.length, 0)} onOpen={open} onReview={() => go('review')} />}
        {view.name === 'review' && <Review queue={queue} busy={running.map((r) => r.part)} onReview={startReview} onResume={show} />}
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
            onStart={() => {
              savedCats.save(sel);
              begin(pickIds(sel, size), size ? 'sample' : 'full', mode);
            }}
            onWordList={() => go('list')}
            onHelp={() => setHelp('prep')}
          />
        )}
        {view.name === 'done' && (
          <Done
            record={view.record}
            onRetry={() => begin(view.record.failed, 'review', view.record.kind as Mode)}
            onAgain={() => begin(pickIds(sel, view.record.scope === 'full' ? 0 : view.record.total), view.record.scope as Scope, view.record.kind as Mode)}
            onHome={() => go('prep')}
          />
        )}
        {view.name === 'list' && <WordList />}
        {view.name === 'settings' && <Settings theme={theme} onTheme={changeTheme} lang={lang} onLang={changeLang} onRestored={() => {
          void storage.loadTests().then(setTests);
          loadTheme();
          loadLang();
          loadBackupDate();
        }} lastBackup={lastBackup} onBackedUp={loadBackupDate} hasHistory={tests.length > 0} onLegal={go} />}
        {legal && <LegalScreen page={legal} />}
        {view.name === 'history' && <BackupReminder due={backupDue(tests.map((test) => test.at), lastBackup, Date.now())} onSaved={loadBackupDate} />}
        {view.name === 'history' && (
          <History tests={tests} kind={historyKind ?? tests[tests.length - 1]?.kind ?? mode} onKind={setHistoryKind} note={saved ? L("History saved in this browser only.", "El historial se guarda solo en este navegador.") : L("Could not save on this device; recent results are kept only while the app stays open.", "No se ha podido guardar en este dispositivo; los últimos resultados se conservan solo mientras la app siga abierta.")} />
        )}
        </Suspense></LoadError>
      </div>
      {tab && <TabBar active={tab} onTab={go} />}
      {appHelp && (
        <HelpModal heading={withLang(appHelp, () => t('appHelpTitle'))} lang={appHelp} onClose={closeAppHelp}>
          <AppHelp lang={appHelp} onLang={setAppHelp} />
        </HelpModal>
      )}
      {help && (
        <HelpModal title={MODULES[help].title} onClose={() => setHelp(null)}>
          <LoadError><Suspense fallback={<Loading />}><ExerciseHelp help={help} /></Suspense></LoadError>
        </HelpModal>
      )}
    </TestsContext>
  );
}
