import { useMemo } from 'react';
import { CAT, CATS, CARDS, cardById, type Cat } from './cards';
import { KIND_LABEL, weakest } from '../../history/stats';
import type { TestRecord } from '../../storage/types';
import type { Mode } from './testReducer';
import { BottomBar } from '../../app/BottomBar';
import { t } from '../../i18n';

export function Home({ mode, sel, size, tests, onMode, onToggleCat, onSize, onStart, onWordList, onHelp }: {
  mode: Mode; sel: Record<Cat, boolean>; size: number; tests: readonly TestRecord[];
  onMode: (m: Mode) => void; onToggleCat: (k: Cat) => void; onSize: (n: number) => void;
  onStart: () => void; onWordList: () => void; onHelp: () => void;
}) {
  const count = CATS.reduce((n, k) => n + (sel[k] ? CARDS.filter(c => c.k === k).length : 0), 0);
  const weak = useMemo(() => weakest(tests, mode, id => cardById.has(id)), [tests, mode]);
  const startText = count ? `Start ${KIND_LABEL[mode]} · ${size && size < count ? size : count} cards` : 'Pick at least one category';
  return <section id="vHome" className="view"><div className="panel">
    <div className="helprow"><button className="hbtn helpbtn" type="button" onClick={onHelp}><i aria-hidden="true">?</i>How it works</button></div>
    <p className="lbl">Mode</p><div className="modes" id="modes">
      <button className="mode" data-m="select" aria-pressed={mode === 'select'} onClick={() => onMode('select')}><b>Select Mode</b><span>Pick the preposition from 14 options</span></button>
      <button className="mode" data-m="write" aria-pressed={mode === 'write'} onClick={() => onMode('write')}><b>Write Mode</b><span>No options: type it yourself</span></button>
    </div>
    <p className="lbl">Categories</p><div className="chips" id="chips">{CATS.map(k => <button className="chip" style={{ '--c': CAT[k].c, '--fg': CAT[k].fg } as React.CSSProperties} data-k={k} aria-pressed={sel[k]} key={k} onClick={() => onToggleCat(k)}><b>{CAT[k].name}</b><span>{CARDS.filter(c => c.k === k).length} cards</span></button>)}</div>
    <p className="lbl">How many cards</p><div className="sizes" id="sizes">{[[0, `All (${count})`], [20, '20'], [40, '40']].map(([n, label]) => <button key={n} data-s={n} aria-pressed={size === n} disabled={!!n && Number(n) >= count} onClick={() => onSize(Number(n))}>{label}</button>)}</div>
    <details className="about"><summary>{t('about')}</summary><p className="note" id="howto">{mode === 'select' ? 'Pick the missing preposition from the buttons. If there are two gaps, fill them in order. The card only flips once you answer: right answers go to the green pile, wrong ones to the red pile.' : 'Type the missing preposition and press Enter. The keyboard stays open for the whole test. If there are two gaps, type the first, press Enter, then the second. Press Enter again to skip the wait after each result.'}</p></details>
  </div>
    <BottomBar><button className="btn primary" id="start" disabled={!count} onClick={onStart}>{startText}</button></BottomBar>
    <div className="row" style={{ marginTop: 12 }}><button className="btn" id="toList" onClick={onWordList}>See the word list</button></div>
    {weak.length > 0 && <div className="section" id="weakBox"><h2 id="weakTitle">Your trickiest cards · {KIND_LABEL[mode]}</h2><div className="weak" id="weak">{weak.map(w => { const card = cardById.get(w.id)!; return <span className="tag" style={{ '--c': CAT[card.k].c } as React.CSSProperties} key={w.id}>{card.plain}<em>{w.failed}/{w.seen}</em></span>; })}</div></div>}
  </section>;
}
