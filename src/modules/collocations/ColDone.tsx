import { useEffect, useState, type CSSProperties } from 'react';
import { fmtTime, pct } from '../../history/stats';
import type { TestRecord } from '../../storage/types';
import type { ColMode } from './colReducer';
import type { ColModule } from './config';
import { FailList } from './FailList';

export function ColDone({ mod, mode, record, onRetry, onHome }: { mod: ColModule; mode: ColMode; record: TestRecord; onRetry: () => void; onHome: () => void }) {
  const score = pct(record);
  const [shown, setShown] = useState(0);
  useEffect(() => { let frame = 0; const start = performance.now(); const tick = (now: number) => { const p = Math.min((now - start) / 900, 1); setShown(Math.round(score * (1 - Math.pow(1 - p, 3)))); if (p < 1) frame = requestAnimationFrame(tick); }; frame = requestAnimationFrame(tick); return () => cancelAnimationFrame(frame); }, [score]);
  const fails = record.fails || [];
  return <section className="view" style={{ '--rs': mod.color } as CSSProperties}><div className="panel">
    <p className="lbl">{mod.title} · {mode === 'pick' ? 'Which verb?' : 'Write the form'} · {record.complete ? 'Finished' : 'Saved as unfinished'}</p>
    <div className="score">{shown}%</div>
    <div className="stats"><div><b style={{ color: 'var(--hit)' }}>{record.ok}</b><span>Right</span></div><div><b style={{ color: 'var(--miss)' }}>{record.ko}</b><span>Wrong</span></div><div><b>{fmtTime(record.ms)}</b><span>Time</span></div></div>
    {fails.length > 0 && <div><p className="lbl">To review</p><FailList fails={fails} /></div>}
    <div className="row" style={{ marginTop: 20 }}>{fails.length > 0 && <button className="btn primary" onClick={onRetry}>Review missed sentences ({fails.length})</button>}<button className="btn" onClick={onHome}>Back to start</button></div>
  </div></section>;
}
