import { describe, expect, it } from 'vitest';
import { consumeStartTab, START_TABS, startTabFromSearch, startUrl, type StartKey } from './startTab';

describe('pestaña de arranque', () => {
  it('sin parámetro, la app arranca como siempre', () => {
    expect(startTabFromSearch('')).toBeNull();
    expect(startTabFromSearch('?utm_source=x')).toBeNull();
  });

  it('cada valor abre su pestaña', () => {
    expect(startTabFromSearch('?tab=practise')).toBe('hub');
    expect(startTabFromSearch('?tab=review')).toBe('review');
    expect(startTabFromSearch('?tab=progress')).toBe('history');
  });

  it('un valor desconocido se ignora, también los nombres heredados del objeto', () => {
    expect(startTabFromSearch('?tab=settings')).toBeNull();
    expect(startTabFromSearch('?tab=')).toBeNull();
    expect(startTabFromSearch('?tab=toString')).toBeNull();
    expect(startTabFromSearch('?tab=__proto__')).toBeNull();
  });

  it('la dirección de cada acceso directo abre la pestaña que dice', () => {
    for (const key of Object.keys(START_TABS) as StartKey[]) {
      const { search } = new URL(startUrl(key), 'https://ejemplo.test/app/');
      expect(startTabFromSearch(search)).toBe(START_TABS[key]);
    }
  });

  it('la dirección de los accesos directos es relativa a la base', () => {
    expect(startUrl('review')).toBe('./?tab=review');
  });
});

describe('consumir la pestaña de arranque', () => {
  const fakeHistory = () => {
    const calls: { state: unknown; url: string }[] = [];
    return { calls, state: { depth: 0 }, replaceState: (state: unknown, _unused: string, url?: string | URL | null) => void calls.push({ state, url: String(url) }) };
  };

  it('devuelve la pestaña y deja la dirección sin el parámetro, conservando el resto', () => {
    const hist = fakeHistory();
    const tab = consumeStartTab({ href: 'https://ejemplo.test/app/?tab=review&x=1#a', search: '?tab=review&x=1' }, hist);
    expect(tab).toBe('review');
    expect(hist.calls).toEqual([{ state: { depth: 0 }, url: '/app/?x=1#a' }]);
  });

  it('sin parámetro (o con uno desconocido) no toca el historial', () => {
    const hist = fakeHistory();
    expect(consumeStartTab({ href: 'https://ejemplo.test/app/', search: '' }, hist)).toBeNull();
    expect(consumeStartTab({ href: 'https://ejemplo.test/app/?tab=nope', search: '?tab=nope' }, hist)).toBeNull();
    expect(hist.calls).toEqual([]);
  });
});
