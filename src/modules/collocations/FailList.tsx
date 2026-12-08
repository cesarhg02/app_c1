import type { Fail } from '../../storage/types';

/** Una fila por fallo. */
export function failRows(fails: readonly Fail[]) {
  // La voz pasiva y reported speech guardan la frase en d y no llevan etiqueta;
  // reported speech añade quién la dijo.
  return fails.map((fail, index) => <div className="rsf" key={`${fail.s ?? fail.d}-${index}`}>
    <div>{fail.who ? `${fail.who}: ` : null}{fail.s ?? fail.d}</div>
    <div className="meta">{fail.you ? <><s>{fail.you}</s> → </> : null}<b>{fail.a}</b>{fail.lab ? ` · ${fail.lab}` : null}</div>
  </div>);
}

export function FailList({ fails }: { fails: readonly Fail[] }) {
  return <>{failRows(fails)}</>;
}
