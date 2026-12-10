import { ResultScreen } from '../../app/ResultScreen';
import type { TestRecord } from '../../storage/types';
import { failRows } from '../collocations/FailList';
import { L } from '../../i18n';

export function PvDone({ record, onRetry, onAgain, onHome }: { record: TestRecord; onRetry: () => void; onAgain: () => void; onHome: () => void }) {
  return (
    <ResultScreen
      label={`${L("Passive voice", "Voz pasiva")} · ${record.complete ? L("Finished", "Terminado") : L("Saved as unfinished", "Guardado sin terminar")}`}
      color="var(--pv)"
      record={record}
      mistakes={failRows(record.fails ?? [])}
      onRetry={onRetry}
      onAgain={onAgain}
      onHome={onHome}
    />
  );
}
