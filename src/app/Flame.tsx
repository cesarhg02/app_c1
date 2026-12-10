/** Llama de la racha con los días cortando su base. Gris mientras hoy no cuente. Es decorativa. */
export function Flame({ days, off = false }: { days: number; off?: boolean }) {
  const className = ['flame', off && 'off', days >= 100 && 'long'].filter(Boolean).join(' ');
  return (
    <svg className={className} viewBox="0 0 64 80" aria-hidden="true">
      <path d="M33 3C35 14 43 20 50 28C56 35 59 42 59 50C59 64 47 73 32 73C17 73 5 64 5 50C5 41 9 33 16 27C17 33 20 37 24 38C21 25 25 12 33 3Z" />
      <text x="32" y="78">{days}</text>
    </svg>
  );
}
