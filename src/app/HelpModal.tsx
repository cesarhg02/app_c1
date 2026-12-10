import { useEffect, useRef, type ReactNode } from 'react';
import { LEVEL, useBackLayer } from './useBackLayer';
import { L, t } from '../i18n';
/** Ventana de ayuda. Con «heading» se usa para otras explicaciones; sin él, el título es «How it works · …». */
export function HelpModal({ title, heading, children, onClose }: { title?: string; heading?: string; children: ReactNode; onClose: () => void }) {
  const ok = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);
  useBackLayer(LEVEL.modal, onClose);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const timer = window.setTimeout(() => ok.current?.focus({ preventScroll: true }), 30);
    // Escape cierra y Tab no sale de la ventana.
    const keydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); onClose(); return; }
      if (event.key !== 'Tab' || !box.current) return;
      const items = [...box.current.querySelectorAll<HTMLElement>('button, a[href], summary, input, select')];
      const inside = items.includes(document.activeElement as HTMLElement);
      const edge = event.shiftKey ? items[0] : items[items.length - 1];
      if (!inside || document.activeElement === edge) { event.preventDefault(); items[event.shiftKey ? items.length - 1 : 0].focus(); }
    };
    document.addEventListener('keydown', keydown, true);
    return () => { window.clearTimeout(timer); document.removeEventListener('keydown', keydown, true); previous?.focus({ preventScroll: true }); };
  }, [onClose]);
  return <div className="modal" id="helpModal" role="dialog" aria-modal="true" aria-labelledby="helpTitle" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
    <div className="panel" ref={box}><button id="helpClose" aria-label={t('close')} onClick={onClose}>×</button><h2 id="helpTitle">{heading ?? `${L("How it works", "Cómo funciona")} · ${title}`}</h2><div id="helpBody">{children}</div><button ref={ok} className="btn primary" id="helpOk" style={{ width: '100%', marginTop: 14 }} onClick={onClose}>{L("Got it", "Entendido")}</button></div>
  </div>;
}
