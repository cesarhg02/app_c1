// Única puerta para las animaciones lanzadas desde el código. Las de CSS ya las apaga la regla
// «prefers-reduced-motion» de global.css, que no alcanza a las de JavaScript.

/** El usuario ha pedido «reducir movimiento» en su dispositivo. */
export const reducedMotion = (): boolean => !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Como element.animate, pero con «reducir movimiento» no anima y devuelve null: quien espere a que
 * termine la animación debe seguir entonces en el acto.
 */
export function animate(element: Element | null | undefined, frames: Keyframe[], options: KeyframeAnimationOptions): Animation | null {
  if (!element || reducedMotion()) return null;
  return element.animate(frames, options);
}

/** Entrada de cada frase nueva en los módulos de frases. */
export const slideIn = (element: Element | null) =>
  animate(element, [{ transform: 'translateY(14px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,1.2,.4,1)' });
