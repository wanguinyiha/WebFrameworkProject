export default function Toast({ toast, onClose }) {
  return (
    <div className={`toast toast-${toast.type}`}>
      <span className="toast-icon" aria-hidden="true">
        {toast.type === "success" ? "✓" : toast.type === "error" ? "!" : "i"}
      </span>
      <span className="toast-message">{toast.message}</span>
      <button className="toast-close" onClick={onClose} aria-label="Close notification">
        ×
      </button>
    </div>
  );
}
