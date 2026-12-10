// Primera vez con el móvil en español: recomienda usar la app en inglés y pregunta (langPrompt.ts).
import { useRef } from 'react';
import { L, type Lang } from '../i18n';
import { useDialog } from './useDialog';

export function LangPrompt({ onChoose }: { onChoose: (lang: Lang) => void }) {
  const box = useRef<HTMLDivElement>(null);
  // Escape y el «atrás» del móvil son «Seguir en español»: lo que ya se ve, sin cambiar nada.
  useDialog(box, () => onChoose('es'));
  return (
    <div className="modal" id="langPrompt" role="dialog" aria-modal="true" aria-labelledby="langPromptTitle" aria-describedby="langPromptText">
      <div className="panel" ref={box} tabIndex={-1}>
        <h2 id="langPromptTitle">{L('Use the app in English?', '¿Usar la app en inglés?')}</h2>
        <p id="langPromptText" style={{ color: 'var(--mute)' }}>
          {L(
            'We recommend English: you also practise with the menus, messages and explanations. The exercises are always in English, and you can change this later in Settings.',
            'Te recomendamos el inglés: así practicas también con los menús, los avisos y las explicaciones. Los ejercicios son siempre en inglés, y puedes cambiarlo luego en Ajustes.',
          )}
        </p>
        <div className="row">
          <button type="button" className="btn primary" id="langPromptEn" onClick={() => onChoose('en')}>{L('Switch to English', 'Cambiar a inglés')}</button>
          <button type="button" className="btn" id="langPromptEs" onClick={() => onChoose('es')}>{L('Keep Spanish', 'Seguir en español')}</button>
        </div>
      </div>
    </div>
  );
}
