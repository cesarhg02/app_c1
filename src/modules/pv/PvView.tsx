import type { TestRecord } from '../../storage/types';
import { PvDone } from './PvDone';
import { PvHome } from './PvHome';
import { PvTest } from './PvTest';
import type { PvSession } from './usePvSession';

export function PvView({ session, tests, onHelp, onLater }: { session: PvSession; tests: readonly TestRecord[]; onHelp: () => void; onLater: () => void }) {
  const { run, result } = session;
  if (run) return <PvTest key={run.id} state={run} draft={session.draft} onDraft={session.setDraft} onCheck={session.check} onPass={session.pass} onNext={session.next} onStop={session.stop} onDiscard={session.discard} onLater={onLater} />;
  if (result) return <PvDone key={result.record.id} record={result.record} onRetry={session.retry} onAgain={session.again} onHome={session.clearResult} />;
  return <PvHome types={session.types} size={session.size} tests={tests} onType={session.toggleType} onSize={session.setSize} onStart={session.start} onHelp={onHelp} />;
}
