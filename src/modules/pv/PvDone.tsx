import { ResultScreen } from '../../app/ResultScreen';
import type { TestRecord } from '../../storage/types';
import { failRows } from '../collocations/FailList';

export function PvDone({ record, onRetry, onHome }: { record: TestRecord; onRetry: () => void; onHome: () => void }) {
  return (
    <ResultScreen
      label={`Passive voice · ${record.complete ? 'Finished' : 'Saved as unfinished'}`}
      color="var(--pv)"
      record={record}
      mistakes={failRows(record.fails ?? [])}
      onRetry={onRetry}
      onHome={onHome}
    />
  );
}
