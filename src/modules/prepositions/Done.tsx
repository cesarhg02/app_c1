import { useEffect, useState } from 'react';
import { CAT, cardById } from './cards';
import { fmtTime, KIND_LABEL, pct } from '../../history/stats';
import type { TestRecord } from '../../storage/types';
export function Done({ record, onRetry, onHome }: { record: TestRecord; onRetry: () => void; onHome: () => void }) {
  const score = pct(record); const [shown, setShown] = useState(0);
  useEffect(() => { let frame = 0; const start = performance.now(); const tick = (now: number) => { const p = Math.min((now - start) / 900, 1); setShown(Math.round(score * (1 - Math.pow(1 - p, 3)))); if (p < 1) frame = requestAnimationFrame(tick); }; frame = requestAnimationFrame(tick); return () => cancelAnimationFrame(frame); }, [score]);
  const failed = record.failed.map(id => cardById.get(id)).filter((card): card is NonNullable<typeof card> => !!card);
  return <section id="vDone" className="view"><div className="panel"><p className="lbl" id="doneLbl">{KIND_LABEL[record.kind]} · {record.complete ? 'Test finished' : 'Saved as unfinished'}</p><div className="score" id="dScore">{shown}%</div>
    <div className="stats" id="dStats"><div><b style={{ color: 'var(--hit)' }}>{record.ok}</b><span>Right</span></div><div><b style={{ color: 'var(--miss)' }}>{record.ko}</b><span>Wrong</span></div><div><b>{fmtTime(record.ms)}</b><span>Time</span></div></div>
    {failed.length > 0 && <div id="dFailBox"><p className="lbl">To review</p><div className="weak" id="dFail">{failed.map(card => <span className="tag" style={{ '--c': CAT[card.k].c } as React.CSSProperties} key={card.id}>{card.plain}<em>you put {record.wrong[card.id] || ''}</em></span>)}</div></div>}
    <div className="row" style={{ marginTop: 20 }}>{failed.length > 0 && <button className="btn primary" id="retry" onClick={onRetry}>Review missed cards ({failed.length})</button>}<button className="btn" id="home" onClick={onHome}>Back to start</button></div>
  </div></section>;
}
