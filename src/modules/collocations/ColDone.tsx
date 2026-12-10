import type { ColMode } from './colReducer';
import type { ColModule } from './config';
import { ResultScreen } from '../../app/ResultScreen';
import type { TestRecord } from '../../storage/types';
import { failRows } from './FailList';
import { L } from '../../i18n';

export function ColDone({ mod, mode, record, onRetry, onAgain, onHome }: { mod: ColModule; mode: ColMode; record: TestRecord; onRetry: () => void; onAgain: () => void; onHome: () => void }) {
  return (
    <ResultScreen
      label={`${mod.title} · ${mode === 'pick' ? L('Which verb?', '¿Qué verbo?') : L('Write the form', 'Escribe la forma')} · ${record.complete ? L("Finished", "Terminado") : L("Saved as unfinished", "Guardado sin terminar")}`}
      color={mod.color}
      record={record}
      mistakes={failRows(record.fails ?? [])}
      onRetry={onRetry}
      onAgain={onAgain}
      onHome={onHome}
    />
  );
}
