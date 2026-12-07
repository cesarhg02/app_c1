import { Fragment } from 'react';

export interface CrumbItem { label: string; onClick?: () => void }
export function Crumbs({ items }: { items: CrumbItem[] }) {
  if (!items.length) return null;
  return <nav className="crumbs" id="crumbs" aria-label="Where you are">{items.map((item, i) => <Fragment key={`${item.label}-${i}`}>{i > 0 && <span className="sep" aria-hidden="true">›</span>}{item.onClick ? <button onClick={item.onClick}>{item.label}</button> : <b aria-current="page">{item.label}</b>}</Fragment>)}</nav>;
}
