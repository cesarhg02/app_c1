import { ResultScreen } from '../../app/ResultScreen';
import type { TestRecord } from '../../storage/types';
import { failRows } from '../collocations/FailList';
import { L } from '../../i18n';

export function RsDone({ record, onRetry, onHome }: { record: TestRecord; onRetry: () => void; onHome: () => void }) {
  return (
    <ResultScreen
      label={`${L("Reported speech", "Estilo indirecto")} · ${record.complete ? L("Finished", "Terminado") : L("Saved as unfinished", "Guardado sin terminar")}`}
      color="var(--rs)"
      record={record}
      mistakes={failRows(record.fails ?? [])}
      onRetry={onRetry}
      onHome={onHome}
    />
  );
}
