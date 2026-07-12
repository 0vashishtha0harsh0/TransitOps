import { useEffect, useRef } from "react";

export default function Modal({ open, onClose, title, description, children }) {
  const modalRef = useRef(null);
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (!open) return;

    const previousActiveElement = document.activeElement;
    const modalNode = modalRef.current;
    const focusableSelector = "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])";

    const focusableElements = modalNode?.querySelectorAll(focusableSelector) ?? [];
    const firstFocusable = focusableElements[0] ?? closeButtonRef.current;
    const lastFocusable = focusableElements[focusableElements.length - 1] ?? closeButtonRef.current;

    firstFocusable?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }

      if (event.key === "Tab") {
        const activeElement = document.activeElement;
        if (!modalNode?.contains(activeElement)) return;

        if (event.shiftKey) {
          if (activeElement === firstFocusable) {
            event.preventDefault();
            lastFocusable?.focus();
          }
        } else if (activeElement === lastFocusable) {
          event.preventDefault();
          firstFocusable?.focus();
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previousActiveElement?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4" role="dialog" aria-modal="true" aria-labelledby="modal-title" aria-describedby="modal-description">
      <div ref={modalRef} className="w-full max-w-4xl overflow-hidden rounded-[32px] border border-white/10 bg-slate-950 shadow-2xl shadow-black/40">
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5 bg-slate-900/95">
          <div>
            <h3 id="modal-title" className="text-lg font-semibold text-white">{title}</h3>
            {description && <p id="modal-description" className="mt-1 text-sm text-slate-400">{description}</p>}
          </div>
          <button ref={closeButtonRef} onClick={onClose} className="rounded-full border border-white/10 bg-slate-900 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800">
            Close
          </button>
        </div>
        <div className="p-6 text-sm text-slate-200">{children}</div>
      </div>
    </div>
  );
}
