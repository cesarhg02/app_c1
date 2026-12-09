// Pestaña con la que arranca la app según el parámetro ?tab= de la dirección.
// La app no tiene una URL por pestaña; este parámetro existe para los accesos directos
// del manifest («Practise» y «Review» al mantener pulsado el icono en Android).
import type { Tab } from './TabBar';

export const START_PARAM = 'tab';

/** Valor del parámetro → pestaña. Los valores son los nombres que ve el usuario. */
export const START_TABS = { practise: 'hub', review: 'review', progress: 'history' } as const satisfies Record<string, Tab>;
export type StartKey = keyof typeof START_TABS;

/** Dirección relativa a la raíz de la app (sirve con cualquier base o dominio). */
export const startUrl = (key: StartKey): string => `./?${START_PARAM}=${key}`;

export function startTabFromSearch(search: string): Tab | null {
  const value = new URLSearchParams(search).get(START_PARAM);
  return value !== null && Object.hasOwn(START_TABS, value) ? START_TABS[value as StartKey] : null;
}

/**
 * Lee la pestaña de arranque y quita el parámetro de la barra de direcciones
 * (sin crear una entrada nueva en el historial), para que recargar o compartir la
 * dirección no deje la app fijada en esa pestaña.
 */
export function consumeStartTab(
  loc: Pick<Location, 'href' | 'search'>,
  hist: Pick<History, 'state' | 'replaceState'>,
): Tab | null {
  const tab = startTabFromSearch(loc.search);
  if (tab === null) return null;
  const url = new URL(loc.href);
  url.searchParams.delete(START_PARAM);
  hist.replaceState(hist.state, '', `${url.pathname}${url.search}${url.hash}`);
  return tab;
}
