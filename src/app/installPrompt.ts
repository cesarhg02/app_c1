// Guarda el evento beforeinstallprompt de Chrome para ofrecer el botón «Install» cuando toque.
// El evento puede llegar antes de que se pinte la app, por eso se escucha al cargar el módulo.

export interface InstallPromptEvent extends Event {
  prompt(): Promise<unknown>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export interface InstallState {
  canPrompt: boolean;
  installed: boolean;
}

export type PromptOutcome = 'accepted' | 'dismissed' | 'unavailable';

export function createInstallStore(target: Pick<EventTarget, 'addEventListener'>) {
  let pending: InstallPromptEvent | null = null;
  let state: InstallState = { canPrompt: false, installed: false };
  const listeners = new Set<() => void>();
  const update = (next: InstallState) => {
    state = next;
    listeners.forEach((listener) => listener());
  };

  target.addEventListener('beforeinstallprompt', (event) => {
    // Sin esto Android enseña su propia franja además de la tarjeta.
    event.preventDefault();
    pending = event as InstallPromptEvent;
    update({ canPrompt: true, installed: false });
  });
  target.addEventListener('appinstalled', () => {
    pending = null;
    update({ canPrompt: false, installed: true });
  });

  return {
    subscribe(listener: () => void): () => void {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    get: (): InstallState => state,
    /** Abre la ventana de instalar del navegador. Cada evento solo sirve una vez. */
    async prompt(): Promise<PromptOutcome> {
      const event = pending;
      if (!event) return 'unavailable';
      pending = null;
      try {
        await event.prompt();
        const { outcome } = await event.userChoice;
        update({ canPrompt: pending !== null, installed: outcome === 'accepted' || state.installed });
        return outcome;
      } catch {
        update({ ...state, canPrompt: pending !== null });
        return 'unavailable';
      }
    },
  };
}

export const installStore = createInstallStore(typeof window === 'undefined' ? new EventTarget() : window);
