import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BRAND } from './brand';

describe('nombre de la app', () => {
  it('tiene nombre, nombre corto y descripción', () => {
    expect(BRAND.name.length).toBeGreaterThan(0);
    expect(BRAND.shortName.length).toBeGreaterThan(0);
    expect(BRAND.description.length).toBeGreaterThan(0);
  });

  it('el nombre corto cabe bajo el icono (12 caracteres o menos)', () => {
    expect(BRAND.shortName.length).toBeLessThanOrEqual(12);
  });

  it('index.html no repite el nombre: usa la marca', () => {
    const html = readFileSync('index.html', 'utf8');
    expect(html).toContain('<title>%BRAND_NAME%</title>');
    expect(html).not.toContain(BRAND.name);
  });

  it('el color del manifest es el fondo del tema claro, el mismo de la CSS y de la meta theme-color', () => {
    const css = readFileSync('src/styles/global.css', 'utf8');
    expect(css).toContain(`--bg:light-dark(${BRAND.themeColor},`);
    const html = readFileSync('index.html', 'utf8');
    expect(html).toContain(`<meta name="theme-color" content="${BRAND.themeColor}" media="(prefers-color-scheme: light)" />`);
  });
});
