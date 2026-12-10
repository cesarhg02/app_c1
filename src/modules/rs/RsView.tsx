import type { TestRecord } from '../../storage/types';
import { RsDone } from './RsDone';
import { RsHome } from './RsHome';
import { RsTest } from './RsTest';
import type { RsSession } from './useRsSession';

export function RsView({ session, tests, onHelp, onLater }: { session: RsSession; tests: readonly TestRecord[]; onHelp: () => void; onLater: () => void }) {
  const { run, result } = session;
  if (run) return <RsTest key={run.id} state={run} draft={session.draft} onDraft={session.setDraft} onCheck={session.check} onPass={session.pass} onNext={session.next} onStop={session.stop} onDiscard={session.discard} onLater={onLater} />;
  if (result) return <RsDone key={result.record.id} record={result.record} onRetry={session.retry} onAgain={session.again} onHome={session.clearResult} />;
  return <RsHome types={session.types} size={session.size} tests={tests} onType={session.toggleType} onSize={session.setSize} onStart={session.start} onHelp={onHelp} />;
}
