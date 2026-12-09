// Enlace «Report a mistake» de las correcciones. No sale mientras no haya correo en owner.ts.
import { getLang, t } from '../i18n';
import { BRAND } from './brand';
import { OWNER } from './owner';
import { reportMailto, type Mistake } from './report';
import { APP_VERSION } from './version';

export function ReportLink({ mistake }: { mistake: Mistake }) {
  const href = reportMailto(mistake, { email: OWNER.email, app: BRAND.name, version: APP_VERSION, lang: getLang() });
  if (!href) return null;
  // Intro sobre el enlace lo abre: sin esto, el atajo del ejercicio se lo quedaría para pasar de frase.
  return <a className="report" href={href} onKeyDown={(event) => event.stopPropagation()}>{t('reportMistake')}</a>;
}
