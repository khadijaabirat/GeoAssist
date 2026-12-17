import { useEffect, useRef, useState } from "react";
 
export default function Toast({
  message,
  type = "success",
  timeout = 3000,
  onClose,
}) {
  const [visible, setVisible] = useState(Boolean(message));
 
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!message) {
      setVisible(false);
      return undefined;
    }

    setVisible(true);

    const timeoutId = setTimeout(() => {
      setVisible(false);
      if (onCloseRef.current) onCloseRef.current();
    }, timeout);

    return () => clearTimeout(timeoutId);
  }, [message, timeout]);

  if (!message || !visible) return null;

  function fermer() {
    setVisible(false);
    if (onCloseRef.current) onCloseRef.current();
  }

  return (
    <div className={`toast toast-${type}`} role="status" aria-live="polite">
      <span>{message}</span>
      <button
        type="button"
        className="toast-close"
        onClick={fermer}
        aria-label="Fermer la notification"
      >
        ×
      </button>
    </div>
  );
}
