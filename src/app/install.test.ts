import { describe, expect, it } from 'vitest';
import { canAddFromIosBrowser, installWay, iosVersion, parseDismissed, showInstallCard, type InstallEnv } from './install';
import { createInstallStore, type InstallPromptEvent } from './installPrompt';

const DAY = 24 * 60 * 60 * 1000;

const env = (overrides: Partial<InstallEnv> = {}): InstallEnv => ({
  displayStandalone: false,
  navigatorStandalone: undefined,
  userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
  maxTouchPoints: 0,
  canPrompt: false,
  justInstalled: false,
  ...overrides,
});

describe('detección de instalación', () => {
  it('reconoce Safari en iPhone y iPad, incluido el iPad presentado como Macintosh', () => {
    expect(installWay(env({
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
    }))).toBe('ios-safari');
    expect(installWay(env({
      userAgent: 'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
    }))).toBe('ios-safari');
    expect(installWay(env({
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15',
      maxTouchPoints: 5,
    }))).toBe('ios-safari');
  });

  it('Chrome, Edge y Firefox de iOS 16.4 o posterior se instalan desde su propio «Compartir»', () => {
    const agentes = [
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/120.0.6099.101 Mobile/15E148 Safari/604.1',
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) FxiOS/121.0 Mobile/15E148 Safari/605.1.15',
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) EdgiOS/120.2210.112 Mobile/15E148 Safari/605.1.15',
      'Mozilla/5.0 (iPhone; CPU iPhone OS 16_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/112.0.5615.46 Mobile/15E148 Safari/604.1',
      'Mozilla/5.0 (iPhone; CPU iPhone OS 16_4_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/112.0 Mobile/15E148 Safari/604.1',
      'Mozilla/5.0 (iPad; CPU OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0 Mobile/15E148 Safari/604.1',
    ];
    for (const userAgent of agentes) expect(installWay(env({ userAgent }))).toBe('ios-browser');
  });

  it('con iOS anterior a 16.4 o sin versión conocida, esos navegadores siguen mandando a Safari', () => {
    const agentes = [
      'Mozilla/5.0 (iPhone; CPU iPhone OS 16_3 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/110.0 Mobile/15E148 Safari/604.1',
      'Mozilla/5.0 (iPhone; CPU iPhone OS 15_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) EdgiOS/109.0 Mobile/15E148 Safari/605.1.15',
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/120.0 Safari/604.1',
    ];
    for (const userAgent of agentes) expect(installWay(env({ userAgent, maxTouchPoints: 5 }))).toBe('ios-other');
  });

  it('lee la versión de iOS del navegador', () => {
    expect(iosVersion('Mozilla/5.0 (iPhone; CPU iPhone OS 16_4_1 like Mac OS X)')).toEqual([16, 4]);
    expect(iosVersion('Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)')).toEqual([17, 0]);
    expect(iosVersion('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)')).toBeNull();
    expect(canAddFromIosBrowser('Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) CriOS/140.0')).toBe(true);
    expect(canAddFromIosBrowser('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) OPiOS/16.0')).toBe(false);
  });

  it('el resto de navegadores de iOS y los integrados en otras apps mandan a Safari', () => {
    const agentes = [
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) OPiOS/16.0 Mobile/15E148 Safari/9537.53',
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 GSA/300.0.0.0',
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 300.0.0.0.0',
    ];
    for (const userAgent of agentes) {
      expect(installWay(env({ userAgent }))).toBe('ios-other');
    }
  });

  it('deja como manual Safari de escritorio y Firefox en Android; Chrome en Android depende del evento', () => {
    expect(installWay(env({
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15',
    }))).toBe('manual');
    expect(installWay(env({
      userAgent: 'Mozilla/5.0 (Android 14; Mobile; rv:121.0) Gecko/121.0 Firefox/121.0',
    }))).toBe('manual');
    const chromeAndroid = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36';
    expect(installWay(env({ userAgent: chromeAndroid }))).toBe('manual');
    expect(installWay(env({ userAgent: chromeAndroid, canPrompt: true }))).toBe('prompt');
  });

  it('da prioridad a instalado y a recién instalado', () => {
    expect(installWay(env({ canPrompt: true, displayStandalone: true }))).toBe('installed');
    expect(installWay(env({ canPrompt: true, navigatorStandalone: true }))).toBe('installed');
    expect(installWay(env({ canPrompt: true, justInstalled: true }))).toBe('just-installed');
  });
});

describe('tarjeta de instalación', () => {
  const now = 1_700_000_000_000;

  it('solo aparece para prompt y navegadores iOS compatibles', () => {
    for (const way of ['prompt', 'ios-safari', 'ios-browser', 'ios-other'] as const) {
      expect(showInstallCard(way, null, now)).toBe(true);
    }
    for (const way of ['installed', 'just-installed', 'manual'] as const) {
      expect(showInstallCard(way, null, now)).toBe(false);
    }
  });

  it('respeta 30 días de cierre y trata fechas futuras con distancia absoluta', () => {
    expect(showInstallCard('prompt', now - 29 * DAY, now)).toBe(false);
    expect(showInstallCard('prompt', now - 30 * DAY, now)).toBe(true);
    expect(showInstallCard('prompt', now + DAY, now)).toBe(false);
    expect(showInstallCard('prompt', now + 31 * DAY, now)).toBe(true);
  });

  it('parsea una fecha de cierre válida y descarta valores inválidos', () => {
    for (const value of [null, '', 'abc', '0', '-5']) {
      expect(parseDismissed(value)).toBeNull();
    }
    expect(parseDismissed('1700000000000')).toBe(1_700_000_000_000);
  });
});

describe('almacén de instalación', () => {
  const eventoInstalable = (outcome: 'accepted' | 'dismissed', prompt: () => Promise<unknown> = async () => undefined) => {
    const event = new Event('beforeinstallprompt', { cancelable: true }) as InstallPromptEvent;
    event.prompt = prompt;
    event.userChoice = Promise.resolve({ outcome });
    return event;
  };

  it('cancela el evento, permite un intento y guarda accepted como instalada', async () => {
    const target = new EventTarget();
    const store = createInstallStore(target);
    const event = eventoInstalable('accepted');

    target.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(store.get()).toEqual({ canPrompt: true, installed: false });
    expect(await store.prompt()).toBe('accepted');
    expect(store.get()).toEqual({ canPrompt: false, installed: true });
    expect(await store.prompt()).toBe('unavailable');
  });

  it('un resultado dismissed no marca la app como instalada y el evento solo se usa una vez', async () => {
    const target = new EventTarget();
    const store = createInstallStore(target);
    target.dispatchEvent(eventoInstalable('dismissed'));

    expect(await store.prompt()).toBe('dismissed');
    expect(store.get()).toEqual({ canPrompt: false, installed: false });
    expect(await store.prompt()).toBe('unavailable');
  });

  it('devuelve unavailable si prompt lanza una excepción', async () => {
    const target = new EventTarget();
    const store = createInstallStore(target);
    target.dispatchEvent(eventoInstalable('accepted', async () => { throw new Error('falló'); }));

    expect(await store.prompt()).toBe('unavailable');
    expect(store.get()).toEqual({ canPrompt: false, installed: false });
  });

  it('appinstalled marca instalada y desactiva el prompt pendiente', async () => {
    const target = new EventTarget();
    const store = createInstallStore(target);
    target.dispatchEvent(eventoInstalable('accepted'));
    target.dispatchEvent(new Event('appinstalled'));

    expect(store.get()).toEqual({ canPrompt: false, installed: true });
    expect(await store.prompt()).toBe('unavailable');
  });

  it('avisa a suscriptores, deja de avisar al darse de baja y conserva el objeto si no cambia', () => {
    const target = new EventTarget();
    const store = createInstallStore(target);
    const initial = store.get();
    let avisos = 0;
    const unsubscribe = store.subscribe(() => { avisos += 1; });

    expect(store.get()).toBe(initial);
    target.dispatchEvent(eventoInstalable('dismissed'));
    expect(avisos).toBe(1);
    expect(store.get()).not.toBe(initial);
    const current = store.get();
    expect(store.get()).toBe(current);

    unsubscribe();
    target.dispatchEvent(new Event('appinstalled'));
    expect(avisos).toBe(1);
  });
});
