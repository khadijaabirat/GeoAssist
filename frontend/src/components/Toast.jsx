import { useEffect, useRef, useState } from "react";

/**
 * Notification temporaire (confirmation ou information).
 * S'affiche dès qu'un `message` est fourni puis disparaît après `timeout` ms.
 */
export default function Toast({
  message,
  type = "success",
  timeout = 3000,
  onClose,
}) {
  const [visible, setVisible] = useState(Boolean(message));

  // La référence évite de relancer le minuteur quand le parent re-rend
  // (par exemple lorsqu'un deuxième toast est ajouté).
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
