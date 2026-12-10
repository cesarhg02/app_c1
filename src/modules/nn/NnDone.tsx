import type { NnMode } from '../../engine/nn';
import { MODE_NAME } from './nnReducer';
import { ResultScreen } from '../../app/ResultScreen';
import type { TestRecord } from '../../storage/types';
import { failRows } from '../collocations/FailList';
import { L } from '../../i18n';

export function NnDone({ mode, record, onRetry, onAgain, onHome }: { mode: NnMode; record: TestRecord; onRetry: () => void; onAgain: () => void; onHome: () => void }) {
  return (
    <ResultScreen
      label={`No / none / not · ${MODE_NAME[mode]} · ${record.complete ? L("Finished", "Terminado") : L("Saved as unfinished", "Guardado sin terminar")}`}
      color="var(--nn)"
      record={record}
      mistakes={failRows(record.fails ?? [])}
      onRetry={onRetry}
      onAgain={onAgain}
      onHome={onHome}
    />
  );
}
