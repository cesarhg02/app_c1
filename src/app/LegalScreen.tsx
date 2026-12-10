// Pantalla de Privacy o de Terms, a la que se llega desde Ajustes.
import { L, t, getLang } from '../i18n';
import { BRAND } from './brand';
import { legalDoc, type LegalPage } from './legalTexts';
import { hasEmail, OWNER } from './owner';

export function LegalScreen({ page }: { page: LegalPage }) {
  const doc = legalDoc(page, getLang(), OWNER, BRAND.name);
  const updated = new Date(OWNER.legalDate).toLocaleDateString(L('en-GB', 'es-ES'), { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  // Mientras falte el correo, la línea de contacto no sale: no se enseña el marcador.
  const contact = hasEmail(OWNER.email) && (
    <p>{t('contact')} <a href={`mailto:${OWNER.email}`}>{OWNER.email}</a></p>
  );
  return (
    <section id="vLegal" className="view legal" data-page={page}>
      <div className="panel">
        <p className="note">{t('lastUpdated')} {updated}</p>
        <p>{doc.intro}</p>
        {doc.sections.map((section) => (
          <div key={section.heading}>
            <h2>{section.heading}</h2>
            {section.text?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            {section.list && <ul>{section.list.map((item) => <li key={item}>{item}</li>)}</ul>}
            {section.after?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            {section.contact && contact}
          </div>
        ))}
      </div>
    </section>
  );
}
