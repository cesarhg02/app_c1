export function ConfirmModal({ text, onSave, onDiscard, onBack }: { text: string; onSave: () => void; onDiscard: () => void; onBack: () => void }) {
  return <div className="modal" id="modal"><div className="panel"><h2>Leave the test?</h2><p id="mTxt" style={{ color: 'var(--mute)' }}>{text}</p><div className="row">
    <button className="btn primary" id="mSave" onClick={onSave}>Save and quit</button><button className="btn" id="mDrop" onClick={onDiscard}>Discard</button><button className="btn" id="mBack" onClick={onBack}>Keep going</button>
  </div></div></div>;
}
