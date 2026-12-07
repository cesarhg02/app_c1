import { useMemo, useState } from 'react';
import { CAT, CATS, CARDS, type Cat } from './cards';
import { FullPhrase } from './CardText';
export function WordList() {
  const [query, setQuery] = useState('');
  const groups = useMemo(() => CATS.map(k => ({ k, cards: CARDS.filter(c => c.k === k && (!query.trim() || c.plain.toLowerCase().includes(query.trim().toLowerCase()))) })).filter(g => g.cards.length), [query]);
  return <section id="vList" className="view"><input id="q" className="search" value={query} onChange={e => setQuery(e.target.value)} type="search" placeholder="Search a word or preposition" autoComplete="off" /><div id="groups">{groups.length ? groups.map(({ k, cards }) => <WordGroup key={k} cat={k} cards={cards} />) : <p className="empty-s">Nothing matches that search.</p>}</div></section>;
}
function WordGroup({ cat, cards }: { cat: Cat; cards: typeof CARDS }) {
  return <div className="grp" style={{ '--c': CAT[cat].c } as React.CSSProperties}><h2><i />{CAT[cat].name} + preposition <span>{cards.length}</span></h2><div className="words">{cards.map(card => <div className="wl" key={card.id}><FullPhrase card={card} />{card.hint && <small>{card.hint}</small>}</div>)}</div></div>;
}
