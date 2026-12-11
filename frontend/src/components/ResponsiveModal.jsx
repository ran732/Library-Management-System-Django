import { useEffect } from "react";

export default function ResponsiveModal({ title, onClose, onSubmit, children, footer }) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  const content = (
    <div className="modal-content">
      <div className="modal-header">
        <h5 className="modal-title fw-semibold">{title}</h5>
        <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />
      </div>
      <div className="modal-body">{children}</div>
      {footer && (
        <div className="modal-footer flex-column-reverse flex-sm-row gap-2">{footer}</div>
      )}
    </div>
  );

  return (
    <div
      className="modal show d-block bg-dark bg-opacity-50"
      tabIndex="-1"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable modal-fullscreen-sm-down">
        {onSubmit ? (
          <form className="w-100" onSubmit={onSubmit}>
            {content}
          </form>
        ) : (
          content
        )}
      </div>
    </div>
  );
}
