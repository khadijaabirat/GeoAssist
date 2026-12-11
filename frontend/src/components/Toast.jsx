import React, { useState, useEffect } from "react";

const Toast = ({ message, type = "info", autoHide = true, timeout = 3000 }) => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (show) {
      const timeoutId = setTimeout(() => setShow(false), timeout);
      return () => clearTimeout(timeoutId);
    }
  }, [show, timeout]);

  const className = `toast toast-${type}`;
  return (
    <div
      className={show ? "show" : ""}
      className={className}
      role="alert"
      aria-live="polite"
      aria-atomic="true"
    >
      <div>{message}</div>
      <button
        onClick={() => setShow(false)}
        aria-label="Close toast"
        style={{ float: "right", fontSize: "0.8rem", color: "currentColor" }}>
        ×
      </button>
    </div>
  );
};

Toast.defaultProps = {
  autoHide: true,
  timeout: 3000,
};

export default Toast;
