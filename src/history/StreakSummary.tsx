// La racha en Progress. Es de toda la app, no del ejercicio elegido: va por encima del selector.
import { StreakPanel } from '../app/StreakPanel';
import { bestText, streakRuleText } from '../app/streakText';
import { useToday } from '../app/useToday';
import { L } from '../i18n';
import type { TestRecord } from '../storage/types';
import { streak } from './streak';

export function StreakSummary({ tests }: { tests: readonly TestRecord[] }) {
  const { best } = streak(tests, useToday());
  return (
    <div className="streakbox" id="hStreak">
      <StreakPanel tests={tests} />
      <p className="note">
        {bestText(best)} {streakRuleText()} {L('Grammar and vocabulary also keep a streak of their own, with the same rule.', 'Gramática y vocabulario llevan además su propia racha, con la misma regla.')}
      </p>
    </div>
  );
}
