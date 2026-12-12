import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

import Toast from "../components/Toast.jsx";

const ToastContext = createContext(null);

let prochainId = 1;

/**
 * Fournit des notifications globales accessibles depuis n'importe quelle page.
 * Les toasts s'empilent en haut à droite et disparaissent automatiquement.
 */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((courants) => courants.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback(
    (message, { type = "success", timeout = 3500 } = {}) => {
      if (!message) return null;

      const id = prochainId;
      prochainId += 1;

      setToasts((courants) => [
        ...courants,
        { id, message, type, timeout },
      ]);

      return id;
    },
    []
  );

  const value = useMemo(
    () => ({ showToast, removeToast }),
    [showToast, removeToast]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}

      <div className="toast-stack">
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            message={toast.message}
            type={toast.type}
            timeout={toast.timeout}
            onClose={() => removeToast(toast.id)}
          />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast doit être utilisé dans <ToastProvider>.");
  }

  return context;
}
