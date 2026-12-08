import { useMemo, type CSSProperties } from 'react';
import { weakestLabels } from '../../history/stats';
import type { TestRecord } from '../../storage/types';
import { BANK } from '../../engine/nn';
import { RULES, type RuleId } from '../../data/nn';
import { MODE_NAME } from './nnReducer';
import type { NnMode } from '../../engine/nn';
import { BottomBar } from '../../app/BottomBar';
import { t, L } from '../../i18n';
import { ruleName, ruleText } from '../../i18n/content';

export function NnHome({ mode, size, tests, onMode, onSize, onStart, onHelp }: {
  mode: NnMode; size: number; tests: readonly TestRecord[];
  onMode: (m: NnMode) => void; onSize: (n: number) => void; onStart: () => void; onHelp: () => void;
}) {
  const weak = useMemo(() => weakestLabels(tests, 'nn', Infinity), [tests]);
  return <section className="view" style={{ '--rs': 'var(--nn)' } as CSSProperties}>
    <div className="panel">
      <div className="helprow"><button className="hbtn helpbtn" type="button" onClick={onHelp}><i aria-hidden="true">?</i>{L("How it works", "Cómo funciona")}</button></div>
      <p className="lbl">{L("Mode", "Modo")}</p>
      <div className="modes">
        <button className="mode" aria-pressed={mode === 'pick'} onClick={() => onMode('pick')}><b>{MODE_NAME.pick}</b><span>{L("Choose no, none or not", "Elige no, none o not")}</span></button>
        <button className="mode" aria-pressed={mode === 'spot'} onClick={() => onMode('spot')}><b>{MODE_NAME.spot}</b><span>{L("Is the underlined word right? If not, fix it", "¿Está bien la palabra subrayada? Si no, corrígela")}</span></button>
      </div>
      <p className="lbl">{L("How many sentences", "Cuántas frases")}</p>
      <div className="sizes">{[10, 20, 30].map((n) => <button key={n} aria-pressed={size === n} onClick={() => onSize(n)}>{n}</button>)}</div>
      <details className="about"><summary>{t('about')}</summary><p className="note">{L(`${BANK.length} sentence patterns, each filled in with different people, places and details every time.`, `${BANK.length} modelos de frase, que cada vez se rellenan con personas, lugares y detalles distintos.`)} {mode === 'pick'
        ? L("Choose the word that goes in the gap (keys 1, 2, 3 work too). The card then tells you which rule applies.", "Elige la palabra que va en el hueco (también valen las teclas 1, 2 y 3). Si fallas, la tarjeta te dice qué regla se aplica.")
        : L("Like the exam-style correction task: about a third of the sentences are already right. Choose Correct, or the word that should replace the underlined one.", "Como el ejercicio de corrección de errores del examen: más o menos un tercio de las frases ya están bien. Elige «Está bien» o la palabra que debe sustituir a la subrayada.")}</p></details>
    </div>
    <BottomBar><button className="btn primary" onClick={onStart}>{L(`Start ${MODE_NAME[mode]} · ${size} sentences`, `Empezar · ${size} frases`)}</button></BottomBar>
    {weak.length > 0 && <div className="section"><h2>{L("Rules you miss most", "Reglas que más fallas")}</h2><div className="weak">{weak.map((item) => {
      const rule = Object.values(RULES).find((r) => r.t === item.lab);
      return <span className="tag" style={{ '--c': rule?.c || 'var(--ink)' } as CSSProperties} key={item.lab}>{ruleName(item.lab)}<em>{item.failed}/{item.seen}</em></span>;
    })}</div></div>}
    <div className="section"><h2>{L("The rules", "Las reglas")}</h2><div className="nnrules">{(Object.keys(RULES) as RuleId[]).map((id) => [id, RULES[id]] as const).map(([id, rule]) => <div className="nnrule" style={{ '--c': rule.c } as CSSProperties} key={rule.t}><b>{ruleName(rule.t)}</b><p>{ruleText(id)}</p><span lang="en">{rule.ex}</span></div>)}</div></div>
  </section>;
}
