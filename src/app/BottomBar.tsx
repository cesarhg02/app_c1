// Barra fina fija abajo con los botones principales de una pantalla que se puede desplazar.
import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

export function BottomBar({ children }: { children: ReactNode }) {
  // Deja sitio al final de la página para que la barra no tape lo último.
  useEffect(() => {
    document.body.classList.add('barred');
    return () => document.body.classList.remove('barred');
  }, []);
  // Fuera de la pantalla, para que sus animaciones no la muevan.
  return createPortal(
    <div className="actionbar">
      <div>{children}</div>
    </div>,
    document.body,
  );
}
