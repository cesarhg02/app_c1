// La racha: la llama de todo lo practicado y, al lado, las de gramática y vocabulario.
import { areaStreak, streak, type Area } from '../history/streak';
import { t } from '../i18n';
import type { TestRecord } from '../storage/types';
import { Flame } from './Flame';
import { noStreakText, streakName, todayText } from './streakText';
import { useToday } from './useToday';

const AREAS: Area[] = ['grammar', 'vocabulary'];

export function StreakPanel({ tests }: { tests: readonly TestRecord[] }) {
  const now = useToday();
  const { current, todayDone } = streak(tests, now);
  return (
    <div className="streak">
      <Flame days={current} off={!todayDone} />
      <p>{current ? <><b>{streakName(current)}</b>{todayText(todayDone)}</> : noStreakText()}</p>
      <div className="subs">
        {AREAS.map((area) => {
          const sub = areaStreak(tests, area, now);
          return (
            <div key={area} className="sub">
              <Flame days={sub.current} off={!sub.todayDone} />
              <span>{t(area)}</span>
              <span className="sr">{streakName(sub.current)}. {todayText(sub.todayDone)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
