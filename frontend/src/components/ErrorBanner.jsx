import React from "react";

export default function ErrorBanner({ error, onClose }) {
  if (!error) return null;

  const [visible, setVisible] = useState(true);

  const handleClose = () => setVisible(false);

  return (
    <div
      className="error-banner"
      role="alert"
      aria-live="polite"
      style={{
        background: "#fee2e2",
        border: "1px solid #fca5a0",
        color: "#991b1b",
        padding: "1rem",
        marginBottom: "1rem",
        borderRadius: "4px",
      }}
    >
      <div style={{ float: "right", fontSize: "1.2rem", cursor: "pointer" }}>
        ×
      </div>
      <span>{error}</span>
    </div>
  );
}