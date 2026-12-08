import type { ColMode } from './colReducer';
import type { ColModule } from './config';
import { ResultScreen } from '../../app/ResultScreen';
import type { TestRecord } from '../../storage/types';
import { failRows } from './FailList';

export function ColDone({ mod, mode, record, onRetry, onHome }: { mod: ColModule; mode: ColMode; record: TestRecord; onRetry: () => void; onHome: () => void }) {
  return (
    <ResultScreen
      label={`${mod.title} · ${mode === 'pick' ? 'Which verb?' : 'Write the form'} · ${record.complete ? 'Finished' : 'Saved as unfinished'}`}
      color={mod.color}
      record={record}
      mistakes={failRows(record.fails ?? [])}
      onRetry={onRetry}
      onHome={onHome}
    />
  );
}
