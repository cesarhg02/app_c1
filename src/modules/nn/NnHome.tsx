import { useMemo, type CSSProperties } from 'react';
import { weakestLabels } from '../../history/stats';
import type { TestRecord } from '../../storage/types';
import { BANK } from '../../engine/nn';
import { RULES } from '../../data/nn';
import { MODE_NAME } from './nnReducer';
import type { NnMode } from '../../engine/nn';
import { BottomBar } from '../../app/BottomBar';
import { t } from '../../i18n';

export function NnHome({ mode, size, tests, onMode, onSize, onStart, onHelp }: {
  mode: NnMode; size: number; tests: readonly TestRecord[];
  onMode: (m: NnMode) => void; onSize: (n: number) => void; onStart: () => void; onHelp: () => void;
}) {
  const weak = useMemo(() => weakestLabels(tests, 'nn', Infinity), [tests]);
  return <section className="view" style={{ '--rs': 'var(--nn)' } as CSSProperties}>
    <div className="panel">
      <div className="helprow"><button className="hbtn helpbtn" type="button" onClick={onHelp}><i aria-hidden="true">?</i>How it works</button></div>
      <p className="lbl">Mode</p>
      <div className="modes">
        <button className="mode" aria-pressed={mode === 'pick'} onClick={() => onMode('pick')}><b>Fill the gap</b><span>Choose no, none or not</span></button>
        <button className="mode" aria-pressed={mode === 'spot'} onClick={() => onMode('spot')}><b>Spot the mistake</b><span>Is the underlined word right? If not, fix it</span></button>
      </div>
      <p className="lbl">How many sentences</p>
      <div className="sizes">{[10, 20, 30].map((n) => <button key={n} aria-pressed={size === n} onClick={() => onSize(n)}>{n}</button>)}</div>
      <BottomBar><button className="btn primary" onClick={onStart}>{`Start ${MODE_NAME[mode]} · ${size} sentences`}</button></BottomBar>
      <details className="about"><summary>{t('about')}</summary><p className="note">{BANK.length} sentence patterns, each filled in with different people, places and details every time. {mode === 'pick'
        ? 'Choose the word that goes in the gap (keys 1, 2, 3 work too). The card then tells you which rule applies.'
        : 'Like the exam-style correction task: about a third of the sentences are already right. Choose Correct, or the word that should replace the underlined one.'}</p></details>
    </div>
    {weak.length > 0 && <div className="section"><h2>Rules you miss most</h2><div className="weak">{weak.map((item) => {
      const rule = Object.values(RULES).find((r) => r.t === item.lab);
      return <span className="tag" style={{ '--c': rule?.c || 'var(--ink)' } as CSSProperties} key={item.lab}>{item.lab}<em>{item.failed}/{item.seen}</em></span>;
    })}</div></div>}
    <div className="section"><h2>The rules</h2><div className="nnrules">{Object.values(RULES).map((rule) => <div className="nnrule" style={{ '--c': rule.c } as CSSProperties} key={rule.t}><b>{rule.t}</b><p>{rule.d}</p><span>{rule.ex}</span></div>)}</div></div>
  </section>;
}
