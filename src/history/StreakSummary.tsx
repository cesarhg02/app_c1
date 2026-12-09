// La racha en Progress. Es de toda la app, no del ejercicio elegido: va por encima del selector.
import { streakRuleText, todayText } from '../app/streakText';
import { useToday } from '../app/useToday';
import { L } from '../i18n';
import type { TestRecord } from '../storage/types';
import { streak } from './streak';

export function StreakSummary({ tests }: { tests: readonly TestRecord[] }) {
  const { current, best, todayDone } = streak(tests, useToday());
  return (
    <div className="streakbox" id="hStreak">
      <div className="summary">
        <div><b>{current}</b><span>{L('Current streak (days)', 'Racha actual (días)')}</span></div>
        <div><b>{best}</b><span>{L('Best streak (days)', 'Mejor racha (días)')}</span></div>
      </div>
      <p className="note">{todayText(todayDone)} · {streakRuleText()}</p>
    </div>
  );
}
