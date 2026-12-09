import { useSyncExternalStore } from 'react';
import { installWay, type InstallWay } from './install';
import { installStore, type PromptOutcome } from './installPrompt';

/** Cómo puede instalarse la app ahora mismo y, si el navegador deja, la orden de instalar. */
export function useInstall(): { way: InstallWay; install: () => Promise<PromptOutcome> } {
  const state = useSyncExternalStore(installStore.subscribe, installStore.get);
  const way = installWay({
    displayStandalone: window.matchMedia('(display-mode: standalone)').matches,
    navigatorStandalone: (navigator as { standalone?: boolean }).standalone,
    userAgent: navigator.userAgent,
    maxTouchPoints: navigator.maxTouchPoints,
    canPrompt: state.canPrompt,
    justInstalled: state.installed,
  });
  return { way, install: installStore.prompt };
}
