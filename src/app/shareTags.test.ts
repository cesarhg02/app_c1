import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BRAND } from './brand';

const html = readFileSync('index.html', 'utf8');

describe('etiquetas para buscadores y para compartir', () => {
  it('la descripción larga tiene entre 50 y 160 caracteres', () => {
    expect(BRAND.summary.length).toBeGreaterThanOrEqual(50);
    expect(BRAND.summary.length).toBeLessThanOrEqual(160);
  });

  it('index.html tiene description, Open Graph y twitter:card, con el texto de la marca', () => {
    expect(html).toContain('<meta name="description" content="%BRAND_SUMMARY%" />');
    expect(html).toContain('<meta property="og:type" content="website" />');
    expect(html).toContain('<meta property="og:title" content="%BRAND_NAME%" />');
    expect(html).toContain('<meta property="og:description" content="%BRAND_SUMMARY%" />');
    expect(html).toContain('<meta name="twitter:card" content="summary_large_image" />');
  });

  it('og:image es una ruta relativa (aún no hay dominio) y declara 1200 × 630', () => {
    expect(html).toContain('<meta property="og:image" content="./og-image.png" />');
    expect(html).toContain('<meta property="og:image:width" content="1200" />');
    expect(html).toContain('<meta property="og:image:height" content="630" />');
    expect(html).not.toMatch(/content="https?:\/\//);
  });

  it('public/og-image.png es un PNG de 1200 × 630', () => {
    const png = readFileSync('public/og-image.png');
    expect([...png.subarray(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
    expect(png.readUInt32BE(16)).toBe(1200);
    expect(png.readUInt32BE(20)).toBe(630);
  });

  it('la imagen no se guarda en el service worker', () => {
    expect(readFileSync('vite.config.ts', 'utf8')).toContain("globIgnores: ['404.html', 'og-image.png']");
  });
});
