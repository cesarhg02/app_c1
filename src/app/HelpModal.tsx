import { useEffect, useRef, type ReactNode } from 'react';
import { LEVEL, useBackLayer } from './useBackLayer';
export function HelpModal({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  const ok = useRef<HTMLButtonElement>(null);
  useBackLayer(LEVEL.modal, onClose);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const timer = window.setTimeout(() => ok.current?.focus({ preventScroll: true }), 30);
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); onClose(); } };
    document.addEventListener('keydown', escape, true);
    return () => { window.clearTimeout(timer); document.removeEventListener('keydown', escape, true); previous?.focus({ preventScroll: true }); };
  }, [onClose]);
  return <div className="modal" id="helpModal" role="dialog" aria-modal="true" aria-labelledby="helpTitle" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
    <div className="panel"><button id="helpClose" aria-label="Close" onClick={onClose}>×</button><h2 id="helpTitle">How it works · {title}</h2><div id="helpBody">{children}</div><button ref={ok} className="btn primary" id="helpOk" style={{ width: '100%', marginTop: 14 }} onClick={onClose}>Got it</button></div>
  </div>;
}
