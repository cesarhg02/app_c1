import { useEffect } from 'react';

/** Ajusta las variables CSS del test al viewport visible (lo que no tapa el teclado). */
export function fitViewport() {
  const root = document.documentElement;
  const vv = window.visualViewport;
  root.style.setProperty('--vh', `${vv ? vv.height : window.innerHeight}px`);
  root.style.setProperty('--vt', `${vv ? vv.offsetTop : 0}px`);
}

export function useVisualViewport() {
  useEffect(() => {
    const vv = window.visualViewport;
    vv?.addEventListener('resize', fitViewport);
    vv?.addEventListener('scroll', fitViewport);
    window.addEventListener('resize', fitViewport);
    fitViewport();
    return () => {
      vv?.removeEventListener('resize', fitViewport);
      vv?.removeEventListener('scroll', fitViewport);
      window.removeEventListener('resize', fitViewport);
    };
  }, []);
}
