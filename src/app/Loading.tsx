import { Component, type ReactNode } from 'react';
import { t } from '../i18n';

/** Mientras llega el trozo de código de una pantalla. */
export function Loading() {
  return <p className="loading" role="status">{t('loading')}</p>;
}

/** ¿El error es que un trozo de código no ha llegado? (el mensaje cambia según el navegador) */
export const isLoadFailure = (error: unknown): boolean =>
  error instanceof Error && (error.name === 'ChunkLoadError' || /dynamically imported module|importing a module script|failed to fetch|load failed/i.test(error.message));

/** Si un trozo no llega (sin conexión y sin copia guardada), en vez de pantalla en blanco: aviso y reintento.
 *  Cualquier otro error sigue su camino, como antes. */
export class LoadError extends Component<{ children: ReactNode }, { error: unknown }> {
  state = { error: null as unknown };
  static getDerivedStateFromError(error: unknown) {
    return { error };
  }
  render() {
    if (this.state.error === null) return this.props.children;
    if (!isLoadFailure(this.state.error)) throw this.state.error;
    return (
      <div className="loading" role="alert">
        <p>{t('loadFailed')}</p>
        <button type="button" className="btn primary" onClick={() => window.location.reload()}>{t('reload')}</button>
      </div>
    );
  }
}
