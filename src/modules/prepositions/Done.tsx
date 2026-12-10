import type { CSSProperties } from 'react';
import { MODULES } from '../../app/modules';
import { ReportLink } from '../../app/ReportLink';
import { cardMistake } from '../../app/reportItems';
import { ResultScreen } from '../../app/ResultScreen';
import { KIND_LABEL } from '../../history/stats';
import type { TestRecord } from '../../storage/types';
import { CAT, cardById } from './cards';
import { L } from '../../i18n';

export function Done({ record, onRetry, onAgain, onHome }: { record: TestRecord; onRetry: () => void; onAgain: () => void; onHome: () => void }) {
  const mistakes = record.failed.flatMap((id) => {
    const card = cardById.get(id);
    if (!card) return [];
    return [
      <div className="rsf" key={card.id}>
        <span className="tag" style={{ '--c': CAT[card.k].c } as CSSProperties}>{card.plain}<em>{L("you put", "pusiste")} {record.wrong[card.id] || ''}</em></span>
        {/* La corrección de la tarjeta pasa sola: el aviso de error se da desde aquí, con calma. */}
        <ReportLink mistake={cardMistake(MODULES.prep.title, card, record.wrong[card.id] || '')} />
      </div>,
    ];
  });
  return (
    <ResultScreen
      label={`${KIND_LABEL[record.kind]} · ${record.complete ? L("Test finished", "Test terminado") : L("Saved as unfinished", "Guardado sin terminar")}`}
      record={record}
      mistakes={mistakes}
      onRetry={onRetry}
      onAgain={onAgain}
      onHome={onHome}
    />
  );
}
