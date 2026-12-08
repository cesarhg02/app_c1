import type { Fail } from '../../storage/types';
import { L } from '../../i18n';
import { ruleName } from '../../i18n/content';

/** Una fila por fallo. */
export function failRows(fails: readonly Fail[]) {
  // La voz pasiva y reported speech guardan la frase en d y no llevan etiqueta;
  // reported speech añade quién la dijo.
  // «Correct» (la frase ya estaba bien) se guarda en inglés y se traduce al mostrarlo.
  const shown = (text: string) => (text === 'Correct' ? L('Correct', 'Está bien') : text);
  return fails.map((fail, index) => <div className="rsf" key={`${fail.s ?? fail.d}-${index}`}>
    <div>{fail.who ? `${fail.who}: ` : null}{fail.s ?? fail.d}</div>
    <div className="meta">{fail.you ? <><s>{shown(fail.you)}</s> → </> : null}<b>{shown(fail.a)}</b>{fail.lab ? ` · ${ruleName(fail.lab)}` : null}</div>
  </div>);
}

export function FailList({ fails }: { fails: readonly Fail[] }) {
  return <>{failRows(fails)}</>;
}
