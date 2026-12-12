export default function ErrorBanner({ error, onClose }) {
  if (!error) return null;

  return (
    <div className="error-banner" role="alert" aria-live="polite">
      <span>{error}</span>
      <button
        type="button"
        className="error-banner-close"
        onClick={onClose}
        aria-label="Fermer le message d'erreur"
      >
        ×
      </button>
    </div>
  );
}
