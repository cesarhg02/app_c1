import { useMemo } from 'react';
import { CAT, CATS, CARDS, cardById, type Cat } from './cards';
import { KIND_LABEL, weakest } from '../../history/stats';
import type { TestRecord } from '../../storage/types';
import type { Mode } from './testReducer';
import { BottomBar } from '../../app/BottomBar';
import { t, L } from '../../i18n';

export function Home({ mode, sel, size, tests, onMode, onToggleCat, onSize, onStart, onWordList, onHelp }: {
  mode: Mode; sel: Record<Cat, boolean>; size: number; tests: readonly TestRecord[];
  onMode: (m: Mode) => void; onToggleCat: (k: Cat) => void; onSize: (n: number) => void;
  onStart: () => void; onWordList: () => void; onHelp: () => void;
}) {
  const count = CATS.reduce((n, k) => n + (sel[k] ? CARDS.filter(c => c.k === k).length : 0), 0);
  const weak = useMemo(() => weakest(tests, mode, id => cardById.has(id)), [tests, mode]);
  const shownCount = size && size < count ? size : count;
  const startText = count ? L(`Start ${KIND_LABEL[mode]} · ${shownCount} cards`, `Empezar · ${shownCount} tarjetas`) : L('Pick at least one category', 'Elige al menos una categoría');
  return <section id="vHome" className="view"><div className="panel">
    <div className="helprow"><button className="hbtn helpbtn" type="button" onClick={onHelp}><i aria-hidden="true">?</i>{L("How it works", "Cómo funciona")}</button></div>
    <p className="lbl">{L("Mode", "Modo")}</p><div className="modes" id="modes">
      <button className="mode" data-m="select" aria-pressed={mode === 'select'} onClick={() => onMode('select')}><b>{KIND_LABEL.select}</b><span>{L("Pick the preposition from 14 options", "Elige la preposición entre 14")}</span></button>
      <button className="mode" data-m="write" aria-pressed={mode === 'write'} onClick={() => onMode('write')}><b>{KIND_LABEL.write}</b><span>{L("No options: type it yourself", "Sin opciones: escríbela tú")}</span></button>
    </div>
    <p className="lbl">{L("Categories", "Categorías")}</p><div className="chips" id="chips">{CATS.map(k => <button className="chip" style={{ '--c': CAT[k].c, '--fg': CAT[k].fg } as React.CSSProperties} data-k={k} aria-pressed={sel[k]} key={k} onClick={() => onToggleCat(k)}><b>{CAT[k].name}</b><span>{CARDS.filter(c => c.k === k).length} {L("cards", "tarjetas")}</span></button>)}</div>
    <p className="lbl">{L("How many cards", "Cuántas tarjetas")}</p><div className="sizes" id="sizes">{[[0, L(`All (${count})`, `Todas (${count})`)], [20, '20'], [40, '40']].map(([n, label]) => <button key={n} data-s={n} aria-pressed={size === n} disabled={!!n && Number(n) >= count} onClick={() => onSize(Number(n))}>{label}</button>)}</div>
    <details className="about"><summary>{t('about')}</summary><p className="note" id="howto">{mode === 'select' ? L("Pick the missing preposition from the buttons. If there are two gaps, fill them in order. The card only flips once you answer: right answers go to the green pile, wrong ones to the red pile.", "Toca la preposición que falta. Si hay dos huecos, rellénalos en orden. La tarjeta se gira al contestar: los aciertos van al montón verde y los fallos al rojo.") : L("Type the missing preposition and press Enter. The keyboard stays open for the whole test. If there are two gaps, type the first, press Enter, then the second. Press Enter again to skip the wait after each result.", "Escribe la preposición que falta y pulsa Intro. El teclado se queda abierto durante todo el test. Si hay dos huecos, escribe la primera, pulsa Intro y luego la segunda. Otro Intro salta la espera tras cada resultado.")}</p></details>
  </div>
    <BottomBar><button className="btn primary" id="start" disabled={!count} onClick={onStart}>{startText}</button></BottomBar>
    <div className="row" style={{ marginTop: 12 }}><button className="btn" id="toList" onClick={onWordList}>{L("See the word list", "Ver la lista de palabras")}</button></div>
    {weak.length > 0 && <div className="section" id="weakBox"><h2 id="weakTitle">{L("Your trickiest cards", "Las que más te cuestan")} · {KIND_LABEL[mode]}</h2><div className="weak" id="weak">{weak.map(w => { const card = cardById.get(w.id)!; return <span className="tag" style={{ '--c': CAT[card.k].c } as React.CSSProperties} key={w.id}>{card.plain}<em>{w.failed}/{w.seen}</em></span>; })}</div></div>}
  </section>;
}
