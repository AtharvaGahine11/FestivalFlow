import React, { useEffect, useRef } from 'react';

export default function PremiumModal({ open, title, onClose, children }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    else if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="app-dialog"
      aria-labelledby="premium-modal-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose?.();
      }}
    >
      <h1 id="premium-modal-title" style={{ margin: '0 0 14px', fontSize: 18 }}>
        {title}
      </h1>
      {children}
    </dialog>
  );
}
