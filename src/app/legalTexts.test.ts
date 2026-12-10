import { describe, expect, it } from 'vitest';
import { LANGS } from '../i18n';
import { legalDoc, type LegalPage } from './legalTexts';
import { hasEmail, OWNER, type Owner } from './owner';

const PAGES: LegalPage[] = ['privacy', 'terms'];
const owner: Owner = { ...OWNER, name: 'Ana Prueba', country: { en: 'Spain', es: 'España' }, host: 'Servidor X' };
const allText = (doc: ReturnType<typeof legalDoc>): string =>
  [doc.intro, ...doc.sections.flatMap((s) => [s.heading, ...(s.text ?? []), ...(s.list ?? []), ...(s.after ?? [])])].join('\n');

describe('textos legales', () => {
  it('los dos idiomas tienen las mismas secciones', () => {
    for (const page of PAGES) {
      const shape = (lang: 'en' | 'es') =>
        legalDoc(page, lang, owner, 'App').sections.map((s) => [s.text?.length ?? 0, s.list?.length ?? 0, s.after?.length ?? 0, !!s.contact]);
      expect(shape('es'), page).toEqual(shape('en'));
    }
  });

  it('toman el nombre de la app, el responsable y el país de la configuración', () => {
    for (const page of PAGES) {
      for (const lang of LANGS) {
        const text = allText(legalDoc(page, lang, owner, 'MiApp'));
        expect(text).toContain('MiApp');
        expect(text).toContain('Ana Prueba');
        expect(text).toContain(owner.country[lang]);
        expect(text).not.toContain('[');
      }
    }
    expect(allText(legalDoc('privacy', 'en', owner, 'App'))).toContain('Servidor X');
  });

  it('la privacidad explica «Report a mistake» solo si el botón sale', () => {
    for (const lang of LANGS) {
      const heading = lang === 'es' ? 'Avisar de un error' : 'Reporting a mistake';
      const has = (email: string) => legalDoc('privacy', lang, { ...owner, email }, 'App').sections.some((s) => s.heading === heading);
      expect(has('[EMAIL]')).toBe(false);
      expect(has('ana@dominio.es')).toBe(true);
    }
  });

  it('ambas páginas dan un contacto', () => {
    for (const page of PAGES) expect(legalDoc(page, 'en', owner, 'App').sections.some((s) => s.contact)).toBe(true);
  });

  it('las condiciones dicen que no hay relación con Cambridge ni garantía de aprobar', () => {
    const en = allText(legalDoc('terms', 'en', owner, 'App'));
    expect(en).toContain('not affiliated with, approved by or endorsed by Cambridge University Press & Assessment');
    expect(en).toContain('does not guarantee');
    const es = allText(legalDoc('terms', 'es', owner, 'App'));
    expect(es).toContain('no está afiliada, aprobada ni respaldada por Cambridge University Press & Assessment');
    expect(es).toContain('no garantiza');
  });

  it('las condiciones no afirman que el contenido sea propio (decisión de César, 10-12-2026)', () => {
    const en = allText(legalDoc('terms', 'en', owner, 'App'));
    expect(en).toContain('no authorship of that reference material is claimed');
    expect(en).not.toContain('own practice material');
    const es = allText(legalDoc('terms', 'es', owner, 'App'));
    expect(es).toContain('no se reclama la autoría de ese material');
    expect(es).not.toContain('material de práctica propio');
  });

  it('uso personal: solo se prohíbe copiar la app, no su contenido (decisión de César, 10-12-2026)', () => {
    expect(allText(legalDoc('terms', 'en', owner, 'App'))).toContain('Please do not copy or redistribute the app.');
    expect(allText(legalDoc('terms', 'es', owner, 'App'))).toContain('No copies ni redistribuyas la app.');
    for (const lang of ['en', 'es'] as const) expect(allText(legalDoc('terms', lang, owner, 'App'))).not.toMatch(/its content|su contenido/);
  });
});

describe('datos de quien publica (César, 10-12-2026)', () => {
  it('nombre y país rellenos; el correo sigue pendiente y no es un correo válido', () => {
    expect(OWNER.name).toBe('César Hiraldo');
    expect(OWNER.country).toEqual({ en: 'Spain', es: 'España' });
    for (const page of PAGES) for (const lang of ['en', 'es'] as const) {
      const text = allText(legalDoc(page, lang, OWNER, 'App'));
      expect(text).not.toMatch(/\[NOMBRE\]|\[PAÍS\]|\[EMAIL\]/);
    }
    expect(hasEmail(OWNER.email)).toBe(false);
  });
});

describe('correo de contacto', () => {
  it('el marcador y los huecos no cuentan como correo', () => {
    for (const bad of ['[EMAIL]', '', 'ana', 'ana@', '@dominio.es', 'ana@dominio', 'a b@dominio.es', '[ana@dominio.es]', 'a@b.es?cc=x@y.es']) {
      expect(hasEmail(bad), bad).toBe(false);
    }
  });

  it('una dirección normal sí', () => {
    for (const good of ['ana@dominio.es', 'ana.prueba+c1@sub.dominio.com']) expect(hasEmail(good), good).toBe(true);
  });
});
