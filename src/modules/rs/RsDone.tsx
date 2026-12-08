import { ResultScreen } from '../../app/ResultScreen';
import type { TestRecord } from '../../storage/types';
import { failRows } from '../collocations/FailList';

export function RsDone({ record, onRetry, onHome }: { record: TestRecord; onRetry: () => void; onHome: () => void }) {
  return (
    <ResultScreen
      label={`Reported speech · ${record.complete ? 'Finished' : 'Saved as unfinished'}`}
      color="var(--rs)"
      record={record}
      mistakes={failRows(record.fails ?? [])}
      onRetry={onRetry}
      onHome={onHome}
    />
  );
}
