import type { Fail } from '../../storage/types';

export function FailList({ fails }: { fails: readonly Fail[] }) {
  // La voz pasiva guarda la frase en d y no lleva etiqueta.
  return <>{fails.map((fail, index) => <div className="rsf" key={`${fail.s ?? fail.d}-${index}`}>
    <div>{fail.s ?? fail.d}</div>
    <div className="meta">{fail.you ? <><s>{fail.you}</s> → </> : null}<b>{fail.a}</b>{fail.lab ? ` · ${fail.lab}` : null}</div>
  </div>)}</>;
}
