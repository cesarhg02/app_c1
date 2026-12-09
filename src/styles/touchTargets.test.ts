// Ley de Fitts: nada con lo que se responde puede medir menos de 44 px de alto, en ningún tamaño
// de pantalla. Mira las alturas declaradas en global.css, también las de móviles bajos.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync(new URL('./global.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selectors, body]) => ({ selectors: selectors.split(',').map((s) => s.trim()), body }));

/** Alturas mínimas que declara cualquier regla con ese selector exacto. */
const heights = (selector: string) =>
  rules.filter((r) => r.selectors.includes(selector)).flatMap((r) => [...r.body.matchAll(/(?:^|;)\s*min-height:\s*(\d+)px/g)].map((m) => Number(m[1])));

describe('tamaño de los botones de respuesta', () => {
  // Opciones, «Check» / «Don't know» / «Next», y la casilla y «Don't know» de las tarjetas.
  it.each(['.opt', '.clpick .opt', '.btn', '.exfoot .btn', '.wbox button', '.fbox', '.rsin'])('%s mide al menos 44 px', (selector) => {
    const found = heights(selector);
    expect(found.length).toBeGreaterThan(0);
    expect(Math.min(...found)).toBeGreaterThanOrEqual(44);
  });
});
