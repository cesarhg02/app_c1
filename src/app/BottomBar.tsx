// Botones principales de una pantalla: van justo debajo del contenido y, si no cabe, se quedan
// pegados abajo.
import { useEffect, type ReactNode } from 'react';

export function BottomBar({ children }: { children: ReactNode }) {
  // Quita el margen del final de la página, que haría desplazar una pantalla que ya cabe.
  useEffect(() => {
    document.body.classList.add('barred');
    return () => document.body.classList.remove('barred');
  }, []);
  return <div className="actionbar">{children}</div>;
}
