// Piezas comunes para pintar el texto de una tarjeta.
import { Fragment } from 'react';
import { softParts, type Card } from './cards';

export function SoftText({ text }: { text: string }) {
  return (
    <>
      {softParts(text).map((p, i) => (p.soft ? <i key={i}>{p.text}</i> : <Fragment key={i}>{p.text}</Fragment>))}
    </>
  );
}

/** Frase completa, con las preposiciones en negrita. */
export function FullPhrase({ card }: { card: Card }) {
  return (
    <>
      {card.segments.map((s, i) => ('slot' in s ? <b key={i}>{s.slot.join('/')}</b> : <SoftText key={i} text={s.text} />))}
    </>
  );
}
