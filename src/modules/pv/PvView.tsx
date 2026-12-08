import type { TestRecord } from '../../storage/types';
import { PvDone } from './PvDone';
import { PvHome } from './PvHome';
import { PvTest } from './PvTest';
import type { PvSession } from './usePvSession';

export function PvView({ session, tests, onHelp }: { session: PvSession; tests: readonly TestRecord[]; onHelp: () => void }) {
  const { run, result } = session;
  if (run) return <PvTest key={run.id} state={run} draft={session.draft} onDraft={session.setDraft} onCheck={session.check} onPass={session.pass} onNext={session.next} onStop={session.stop} />;
  if (result) return <PvDone key={result.record.id} record={result.record} onRetry={session.retry} onHome={session.clearResult} />;
  return <PvHome types={session.types} size={session.size} tests={tests} onType={session.toggleType} onSize={session.setSize} onStart={session.start} onHelp={onHelp} />;
}
