// «Report a mistake»: un correo ya escrito, que la persona envía (o no) desde su propia app de correo.
// Lleva solo lo del ejercicio, la versión de la app y el idioma: nada del dispositivo ni del historial.
import type { Lang } from '../i18n';
import { hasEmail } from './owner';

export interface Mistake {
  /** Nombre del módulo tal como se ve */
  module: string;
  sentence: string;
  /** Lo que se respondió; vacío si no se contestó */
  answer: string;
  expected: string;
}

export interface ReportContext {
  email: string;
  app: string;
  version: string;
  lang: Lang;
}

const LABELS = {
  en: {
    subject: 'mistake report', intro: 'I think there is a mistake in this exercise.', comment: 'What is wrong (optional):',
    module: 'Module', sentence: 'Sentence', answer: 'My answer', expected: 'Expected answer', version: 'App version', language: 'Language', none: '(no answer)',
  },
  es: {
    subject: 'aviso de error', intro: 'Creo que hay un error en este ejercicio.', comment: 'Qué está mal (opcional):',
    module: 'Módulo', sentence: 'Frase', answer: 'Mi respuesta', expected: 'Respuesta esperada', version: 'Versión de la app', language: 'Idioma', none: '(sin respuesta)',
  },
} satisfies Record<Lang, Record<string, string>>;

/** Algunas apps de correo cortan los enlaces muy largos: se recorta lo que se haya escrito de más. */
const MAX = 400;

/** Una sola línea, recortada sin partir caracteres. Un medio carácter suelto haría fallar el enlace. */
const line = (text: string): string => {
  const chars = Array.from(text.replace(/\p{Cs}/gu, '').replace(/\s+/g, ' ').trim());
  return chars.length > MAX ? `${chars.slice(0, MAX).join('')}…` : chars.join('');
};

export function reportText(mistake: Mistake, { app, version, lang }: Omit<ReportContext, 'email'>): { subject: string; body: string } {
  const label = LABELS[lang];
  return {
    subject: `${app}: ${label.subject} · ${line(mistake.module)}`,
    body: [
      label.intro,
      '',
      label.comment,
      '',
      '',
      '---',
      `${label.module}: ${line(mistake.module)}`,
      `${label.sentence}: ${line(mistake.sentence)}`,
      `${label.answer}: ${line(mistake.answer) || label.none}`,
      `${label.expected}: ${line(mistake.expected)}`,
      `${label.version}: ${version}`,
      `${label.language}: ${lang}`,
    ].join('\r\n'),
  };
}

/** El enlace mailto:, o null si todavía no hay un correo al que escribir. */
export function reportMailto(mistake: Mistake, context: ReportContext): string | null {
  if (!hasEmail(context.email)) return null;
  const { subject, body } = reportText(mistake, context);
  return `mailto:${context.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
