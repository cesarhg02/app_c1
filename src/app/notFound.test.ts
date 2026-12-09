import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('página 404', () => {
  const html = readFileSync('public/404.html', 'utf8');

  it('enlaza a la portada con una ruta relativa a la base', () => {
    expect(html).toContain('<a href="./">');
  });

  it('no usa direcciones absolutas ni recursos por ruta (se sirve desde cualquier dirección)', () => {
    expect(html).not.toMatch(/https?:\/\//);
    expect(html).not.toMatch(/\s(src|href)="\//);
    expect(html).not.toMatch(/<(img|script|link)\b/);
  });

  it('no se indexa', () => {
    expect(html).toContain('<meta name="robots" content="noindex" />');
  });

  it('el service worker no la guarda: las direcciones desconocidas caen en index.html', () => {
    const config = readFileSync('vite.config.ts', 'utf8');
    expect(config).toContain("globIgnores: ['404.html']");
    expect(config).not.toContain('navigateFallback:'); // el valor por defecto de vite-plugin-pwa es index.html
  });
});
