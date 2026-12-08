export const THEMES = ['system', 'light', 'dark'] as const;
export type Theme = (typeof THEMES)[number];

export const asTheme = (value: string | null): Theme => (value === 'light' || value === 'dark' ? value : 'system');

/** «system» sigue al móvil; light y dark lo fuerzan (ver :root[data-theme] en global.css). */
export function applyTheme(theme: Theme): void {
  const root = document.documentElement;
  if (theme === 'system') delete root.dataset.theme;
  else root.dataset.theme = theme;
  // La barra del navegador acompaña al tema forzado.
  for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name=theme-color]')) {
    const own = meta.media.includes('dark') ? '#111318' : '#f2f0eb';
    meta.content = theme === 'system' ? own : theme === 'dark' ? '#111318' : '#f2f0eb';
  }
}
