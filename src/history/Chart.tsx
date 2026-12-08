import { useEffect, useRef, useState } from 'react';
import { fmtDate, fmtDay, pct } from './stats';
import type { TestRecord } from '../storage/types';
import { L } from '../i18n';

export function Chart({ points, kindLabel }: { points: readonly TestRecord[]; kindLabel: string }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const observer = new ResizeObserver(([entry]) => {
      setSize({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    observer.observe(svg);
    return () => observer.disconnect();
  }, []);

  const { width: W, height: H } = size;
  const hasPoints = points.length > 0;
  const left = W < 520 ? 28 : 36;
  const R = 14;
  const top = 14;
  const B = 26;
  const iw = W - left - R;
  const ih = H - top - B;
  const x = (i: number) => left + (points.length === 1 ? iw / 2 : (i / (points.length - 1)) * iw);
  const y = (value: number) => top + ih - (value / 100) * ih;
  const coords = points.map((point, i) => ({ x: x(i), y: y(pct(point)), point }));
  const linePath = coords.map((point, i) => `${i ? 'L' : 'M'}${point.x},${point.y}`).join(' ');
  const areaPath = coords.length
    ? `M${coords[0].x},${y(0)} ${coords.map((point) => `L${point.x},${point.y}`).join(' ')} L${coords[coords.length - 1].x},${y(0)}Z`
    : '';
  const step = Math.ceil(points.length / 6);

  return (
    <>
      <svg ref={svgRef} id="chart" role="img" aria-label={L("Score over time", "Evolución de la nota")}>
        {W > 0 && H > 0 && !hasPoints && (
          <text x={W / 2} y={H / 2} textAnchor="middle" fill="var(--mute)" fontSize="14">
            {L(`The chart appears after your first ${kindLabel} test`, 'La gráfica sale con tu primer test')}
          </text>
        )}
        {W > 0 && H > 0 && hasPoints && (
          <>
            {[0, 50, 100].map((value) => (
              <g key={value}>
                <line x1={left} x2={W - R} y1={y(value)} y2={y(value)} stroke="var(--line)" />
                <text x={left - 8} y={y(value) + 4} textAnchor="end" fontSize="12" fill="var(--mute)">{value}</text>
              </g>
            ))}
            <path d={areaPath} fill="var(--ink)" opacity=".06" />
            <path d={linePath} fill="none" stroke="var(--ink)" strokeWidth="2.5" strokeLinejoin="round" />
            {coords.map(({ point, x: cx, y: cy }) => (
              <circle key={point.id} cx={cx} cy={cy} r="5" fill={point.scope === 'review' ? 'var(--v)' : 'var(--ink)'} stroke="var(--surf)" strokeWidth="2">
                <title>{fmtDate(point.at)}: {pct(point)}%</title>
              </circle>
            ))}
            {W >= 520 && points.map((point, i) => (
              (i % step === 0 || i === points.length - 1) && (
                <text key={point.id} x={x(i)} y={H - 6} textAnchor="middle" fontSize="12" fill="var(--mute)">{fmtDay(point.at)}</text>
              )
            ))}
          </>
        )}
      </svg>
    </>
  );
}
