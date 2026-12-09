// La racha en la portada: una línea discreta bajo «Continue».
import { streak } from '../history/streak';
import type { TestRecord } from '../storage/types';
import { CardFan } from './CardFan';
import { noStreakText, streakName, todayText } from './streakText';
import { useToday } from './useToday';

export function StreakLine({ tests }: { tests: readonly TestRecord[] }) {
  const now = useToday();
  // A quien aún no ha practicado nada no se le habla de rachas.
  if (!tests.length) return null;
  const { current, todayDone } = streak(tests, now);
  return (
    <p className="streak" id="streak">
      <CardFan off={!todayDone} />
      {current ? <><b>{streakName(current)}</b><span>{todayText(todayDone)}</span></> : <span>{noStreakText()}</span>}
    </p>
  );
}
