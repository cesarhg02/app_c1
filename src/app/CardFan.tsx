/** Tres cartas en abanico, la marca de la racha. Apagadas mientras hoy no cuente. Es decorativo. */
export function CardFan({ off = false }: { off?: boolean }) {
  return <span className={off ? 'fan off' : 'fan'} aria-hidden="true"><i /><i /><i /></span>;
}
