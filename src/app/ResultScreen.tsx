// Resultado de un test, igual para los seis módulos: nota y cifras a la vista, los dos primeros
// fallos (el resto, a petición) y los botones siempre abajo.
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { fmtTime, pct } from '../history/stats';
import { t, L } from '../i18n';
import type { TestRecord } from '../storage/types';
import { BottomBar } from './BottomBar';
import { reducedMotion } from './motion';
import { StreakCheer } from './StreakCheer';

const FIRST = 2;

export function ResultScreen({ label, record, color, mistakes, onRetry, onAgain, onHome }: {
  label: string;
  record: TestRecord;
  color?: string;
  /** Un elemento por fallo */
  mistakes: ReactNode[];
  onRetry: () => void;
  /** Otro test con lo mismo; tras un repaso no se ofrece */
  onAgain: () => void;
  onHome: () => void;
}) {
  const score = pct(record);
  const again = !record.scope.endsWith('review');
  const retry = mistakes.length > 0;
  const [shown, setShown] = useState(() => (reducedMotion() ? score : 0));
  const [all, setAll] = useState(false);
  useEffect(() => {
    // Con «reducir movimiento» la nota sale ya, sin contar desde cero.
    if (reducedMotion()) return setShown(score);
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - start) / 900, 1);
      setShown(Math.round(score * (1 - Math.pow(1 - p, 3))));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [score]);

  return (
    <section id="vDone" className="view" style={color ? ({ '--rs': color } as CSSProperties) : undefined}>
      <StreakCheer record={record} />
      <div className="panel">
        <p className="lbl" id="doneLbl">{label}</p>
        <div className="score" id="dScore">{shown}%</div>
        <div className="stats" id="dStats">
          <div><b style={{ color: 'var(--hit)' }}>{record.ok}</b><span>{L("Right", "Aciertos")}</span></div>
          <div><b style={{ color: 'var(--miss)' }}>{record.ko}</b><span>{L("Wrong", "Fallos")}</span></div>
          <div><b>{fmtTime(record.ms)}</b><span>{L("Time", "Tiempo")}</span></div>
        </div>
        {mistakes.length > 0 && (
          <div id="dFailBox">
            <p className="lbl">{L("To review", "Para repasar")}</p>
            <div id="dFail">{all ? mistakes : mistakes.slice(0, FIRST)}</div>
            {mistakes.length > FIRST && (
              <button type="button" className="btn more" id="dMore" aria-expanded={all} onClick={() => setAll(!all)}>
                {all ? t('showLess') : `${t('showAll')} (${mistakes.length})`}
              </button>
            )}
          </div>
        )}
      </div>
      <BottomBar>
        {/* Con los tres botones, repasar los fallos ocupa su propia fila */}
        {retry && <button type="button" className={again ? 'btn primary wide' : 'btn primary last'} id="retry" onClick={onRetry}>{L("Review missed", "Repasar fallos")} ({mistakes.length})</button>}
        <button type="button" className={retry || again ? 'btn' : 'btn primary'} id="home" onClick={onHome}>{L("Back to start", "Al inicio")}</button>
        {again && <button type="button" className={retry ? 'btn' : 'btn primary'} id="again" onClick={onAgain}>{L("New test", "Otro test")}</button>}
      </BottomBar>
    </section>
  );
}
