import { describe, expect, it } from 'vitest';
import type { Sentence } from '../engine/col';
import type { NnItem } from '../engine/nn';
import type { PvItem } from '../engine/pv';
import type { RsItem } from '../engine/rs';
import { setLang } from '../i18n';
import { parseCard } from '../modules/prepositions/cards';
import { reportMailto, reportText, type Mistake, type ReportContext } from './report';
import { cardMistake, colMistake, nnMistake, pvMistake, rsMistake } from './reportItems';
import { APP_VERSION } from './version';

const context: ReportContext = { email: 'ana@dominio.es', app: 'App', version: '1.2.3 (2026-12-09)', lang: 'en' };
const mistake: Mistake = { module: 'Passive', sentence: 'Someone stole it. → It …', answer: 'was stole', expected: 'It was stolen' };

/** Lo que verá la app de correo. */
const open = (url: string) => {
  const [address, query] = url.split('?');
  const params = Object.fromEntries(query.split('&').map((pair) => pair.split('=').map(decodeURIComponent)));
  return { address, subject: params.subject as string, body: params.body as string, query };
};

describe('texto del aviso de error', () => {
  it('lleva módulo, frase, respuesta, respuesta esperada, versión e idioma', () => {
    expect(reportText(mistake, context)).toEqual({
      subject: 'App: mistake report · Passive',
      body: [
        'I think there is a mistake in this exercise.',
        '',
        'What is wrong (optional):',
        '',
        '',
        '---',
        'Module: Passive',
        'Sentence: Someone stole it. → It …',
        'My answer: was stole',
        'Expected answer: It was stolen',
        'App version: 1.2.3 (2026-12-09)',
        'Language: en',
      ].join('\r\n'),
    });
  });

  it('en español', () => {
    const { subject, body } = reportText({ ...mistake, answer: '' }, { ...context, lang: 'es' });
    expect(subject).toBe('App: aviso de error · Passive');
    expect(body).toContain('Mi respuesta: (sin respuesta)');
    expect(body).toContain('Respuesta esperada: It was stolen');
    expect(body.endsWith('Idioma: es')).toBe(true);
  });

  it('lo que se escribió no puede añadir líneas ni alargar el correo sin fin', () => {
    const { body } = reportText({ ...mistake, answer: `a\nExpected answer: b\r\n${'x'.repeat(5000)}` }, context);
    expect(body.split('\r\n').filter((l) => l.startsWith('Expected answer:'))).toEqual(['Expected answer: It was stolen']);
    expect(body.length).toBeLessThan(900);
    expect(body).toContain('x…');
  });

  it('la versión de la app llega de la compilación', () => {
    expect(APP_VERSION).toMatch(/^\d+\.\d+\.\d+ \(\d{4}-\d{2}-\d{2}\)$/);
  });
});

describe('enlace mailto', () => {
  it('no hay enlace mientras el correo sea el marcador', () => {
    expect(reportMailto(mistake, { ...context, email: '[EMAIL]' })).toBeNull();
    expect(reportMailto(mistake, { ...context, email: '' })).toBeNull();
  });

  it('codifica asunto y cuerpo, sin que un signo del ejercicio rompa el enlace', () => {
    const tricky: Mistake = { ...mistake, answer: '100% & more? #1 = a+b "quoted"' };
    const url = reportMailto(tricky, context)!;
    const { address, subject, body, query } = open(url);
    expect(address).toBe('mailto:ana@dominio.es');
    expect(subject).toBe(reportText(tricky, context).subject);
    expect(body).toBe(reportText(tricky, context).body);
    expect(query.split('&')).toHaveLength(2);
    expect(query).not.toContain(' ');
    expect(query).not.toContain('+b');
  });

  it('un emoji partido o recortado no hace fallar la pantalla', () => {
    for (const answer of ['\ud83d', 'a\udc00b', `${'x'.repeat(399)}😀😀`]) {
      expect(() => reportMailto({ ...mistake, answer }, context)).not.toThrow();
    }
    expect(open(reportMailto({ ...mistake, answer: `${'x'.repeat(399)}😀😀` }, context)!).body).toContain('x😀…');
  });
});

describe('lo que va de cada ejercicio', () => {
  it('tarjeta de preposiciones, con dos huecos y pista', () => {
    const card = parseCard('v', 'argue [with] sb [about/over] sth~discutir');
    expect(cardMistake('Dependent prepositions', card, 'with … on')).toEqual({
      module: 'Dependent prepositions',
      sentence: 'argue ___ sb ___ sth (discutir)',
      answer: 'with … on',
      expected: 'with … about / over',
    });
    expect(cardMistake('M', card, '—').answer).toBe('');
  });

  it('collocations, eligiendo verbo o escribiendo la forma', () => {
    const item = { sent: 'She {V} a mistake.', verbs: ['make'], forms: ['made', 'has made'], model: 'made' } as Sentence;
    expect(colMistake('M', item, 'pick', 'do')).toEqual({ module: 'M', sentence: 'She ___ a mistake.', answer: 'do', expected: 'make (made)' });
    expect(colMistake('M', item, 'type', '').expected).toBe('made / has made');
    expect(colMistake('M', { ...item, model: 'make' }, 'pick', 'do').expected).toBe('make');
  });

  const nn: NnItem = { id: 'n0', a: 'no', r: 'nn', s: '__ problem at all.', w: 'not', x: false, sg: false, lab: 'no + noun' };

  it('no / none / not rellenando el hueco', () => {
    expect(nnMistake('M', nn, 'pick', 'not')).toEqual({ module: 'M', sentence: '___ problem at all.', answer: 'Not', expected: 'No' });
  });

  it('no / none / not buscando el error', () => {
    expect(nnMistake('M', { ...nn, ok: false, shown: 'not' }, 'spot', 'ok')).toEqual({ module: 'M', sentence: '[Not] problem at all.', answer: 'Correct', expected: 'No' });
    expect(nnMistake('M', { ...nn, ok: true, shown: 'no' }, 'spot', 'none').expected).toBe('Correct');
    expect(nnMistake('M', nn, 'spot', null).answer).toBe('');
  });

  it('en español, «la frase ya estaba bien» va como se ve en pantalla', () => {
    setLang('es');
    try {
      expect(nnMistake('M', { ...nn, ok: false, shown: 'not' }, 'spot', 'ok').answer).toBe('Está bien');
      expect(nnMistake('M', { ...nn, ok: true, shown: 'no' }, 'spot', 'none').expected).toBe('Está bien');
    } finally {
      setLang('en');
    }
  });

  it('pasiva', () => {
    const item = { d: 'Someone wrote the book.', frame: 'The book', parts: [{ t: 'was written', b: true }, { t: 'by Alex.', b: false }] } as PvItem;
    expect(pvMistake('M', item, 'was wrote')).toEqual({
      module: 'M', sentence: 'Someone wrote the book. → The book …', answer: 'was wrote', expected: 'The book was written by Alex.',
    });
  });

  it('estilo indirecto: los trozos de un grupo van pegados', () => {
    const item = { who: 'Anna', d: '"I can’t go."', frame: 'Anna said', parts: [[{ t: 'she', b: true }], [{ t: 'could', b: true }, { t: 'n’t', b: false }], [{ t: 'go.' }]] } as unknown as RsItem;
    expect(rsMistake('M', item, '')).toEqual({
      module: 'M', sentence: 'Anna: "I can’t go." → Anna said …', answer: '', expected: 'Anna said she couldn’t go.',
    });
  });
});
