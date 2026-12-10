// Celebración breve en el resultado del test con el que se cumple el día. La animación es de CSS,
// así que «reducir movimiento» la apaga y la llama sale quieta.
import { useContext, useMemo } from 'react';
import { dayCompletedBy } from '../history/streak';
import { L } from '../i18n';
import type { TestRecord } from '../storage/types';
import { Flame } from './Flame';
import { streakName } from './streakText';
import { TestsContext } from './testsContext';

export function StreakCheer({ record }: { record: TestRecord }) {
  const tests = useContext(TestsContext);
  // El resultado se repinta en cada fotograma mientras la nota cuenta: se calcula una sola vez.
  const days = useMemo(() => tests && dayCompletedBy(tests, record), [tests, record]);
  if (!days) return null;
  return (
    <div className="cheer" id="cheer" role="status">
      <Flame days={days} />
      <p><b>{streakName(days)}</b><span>{L('Today is done.', 'Hoy ya está cumplido.')}</span></p>
    </div>
  );
}
