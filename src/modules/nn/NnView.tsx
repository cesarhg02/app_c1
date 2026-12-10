import type { TestRecord } from '../../storage/types';
import { NnDone } from './NnDone';
import { NnHome } from './NnHome';
import { NnTest } from './NnTest';
import type { NnSession } from './useNnSession';

export function NnView({ session, tests, onHelp, onLater }: { session: NnSession; tests: readonly TestRecord[]; onHelp: () => void; onLater: () => void }) {
  const { run, result } = session;
  if (run) return <NnTest key={run.id} state={run} onCheck={session.check} onNext={session.next} onStop={session.stop} onDiscard={session.discard} onLater={onLater} />;
  if (result) return <NnDone key={result.record.id} mode={result.mode} record={result.record} onRetry={session.retry} onAgain={session.again} onHome={session.clearResult} />;
  return <NnHome mode={session.mode} size={session.size} tests={tests} onMode={session.changeMode} onSize={session.setSize} onStart={session.start} onHelp={onHelp} />;
}
