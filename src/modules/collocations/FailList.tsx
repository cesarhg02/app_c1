import type { Fail } from '../../storage/types';

export function FailList({ fails }: { fails: readonly Fail[] }) {
  return <>{fails.map((fail, index) => <div className="rsf" key={`${fail.s}-${index}`}>
    <div>{fail.s}</div>
    <div className="meta">{fail.you ? <><s>{fail.you}</s> → </> : null}<b>{fail.a}</b> · {fail.lab}</div>
  </div>)}</>;
}
