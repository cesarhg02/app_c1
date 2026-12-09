// «Hoy» para las pantallas que dependen del día. La app instalada puede quedarse abierta en segundo
// plano de un día para otro: sin esto seguiría diciendo que hoy ya está hecho.
import { useEffect, useState } from 'react';
import { dayNumber } from '../history/streak';

/** Un momento de hoy. Solo cambia (y repinta) cuando cambia el día. */
export function useToday(): number {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const check = () => setNow((before) => (dayNumber(before) === dayNumber(Date.now()) ? before : Date.now()));
    check();
    const timer = setInterval(check, 30_000);
    document.addEventListener('visibilitychange', check);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', check);
    };
  }, []);
  return now;
}
