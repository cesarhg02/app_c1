// Pantalla que toca en un módulo: test en curso, resultado o inicio.
import type { TestRecord } from '../../storage/types';
import { ColDone } from './ColDone';
import { ColHome } from './ColHome';
import { ColTest } from './ColTest';
import type { ColSession } from './useColSession';

export function ColView({ session, tests, onHelp, onLater }: { session: ColSession; tests: readonly TestRecord[]; onHelp: () => void; onLater: () => void }) {
  const { mod, run, result } = session;
  if (run) {
    return <ColTest key={run.id} mod={mod} state={run} draft={session.draft} onDraft={session.setDraft} onCheck={session.check} onNext={session.next} onStop={session.stop} onDiscard={session.discard} onLater={onLater} />;
  }
  if (result) {
    return (
      <ColDone
        key={result.record.id}
        mod={mod}
        mode={result.mode}
        record={result.record}
        onRetry={session.retry}
        onAgain={session.again}
        onHome={session.clearResult}
      />
    );
  }
  return (
    <ColHome
      mod={mod}
      mode={session.mode}
      verbs={session.verbs}
      size={session.size}
      tests={tests}
      onMode={session.changeMode}
      onToggleVerb={session.toggleVerb}
      onSize={session.setSize}
      onStart={session.start}
      onHelp={onHelp}
    />
  );
}
