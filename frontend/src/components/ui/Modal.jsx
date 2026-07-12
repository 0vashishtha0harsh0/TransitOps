import { useEffect, useRef } from "react";

export default function Modal({ open, onClose, title, description, children }) {
  const modalRef = useRef(null);
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (!open) return;

    const previousActiveElement = document.activeElement;
    const modalNode = modalRef.current;
    const focusableSelector = "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])";

    const focusableElements = Array.from(modalNode?.querySelectorAll(focusableSelector) ?? []);
    const firstFocusable = focusableElements.find((element) => {
      const tag = element.tagName.toLowerCase();
      return tag === "input" || tag === "select" || tag === "textarea";
    }) ?? focusableElements[0] ?? closeButtonRef.current;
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-labelledby="modal-title" aria-describedby="modal-description">
      <div ref={modalRef} className="w-full max-w-2xl overflow-hidden rounded-lg border bg-white shadow-xl">
        <div className="flex items-center justify-between border-b px-6 py-4 bg-white">
          <div>
            <h3 id="modal-title" className="text-lg font-semibold text-slate-900">{title}</h3>
            {description && <p id="modal-description" className="mt-1 text-sm text-muted">{description}</p>}
          </div>
          <button ref={closeButtonRef} onClick={onClose} className="btn-ghost">
            Close
          </button>
        </div>
        <div className="p-6 text-sm text-slate-900">{children}</div>
      </div>
    </div>
  );
}
