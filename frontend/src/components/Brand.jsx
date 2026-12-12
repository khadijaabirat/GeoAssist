import { NavLink } from "react-router-dom";

function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="17" height="17" focusable="false">
        <path
          d="M12 22.2s7.1-5.8 7.1-11.2a7.1 7.1 0 1 0-14.2 0c0 5.4 7.1 11.2 7.1 11.2Z"
          fill="currentColor"
        />
        <circle cx="12" cy="10.9" r="2.6" fill="#c9531e" />
      </svg>
    </span>
  );
}

/**
 * Identité GeoAssist. Avec `to`, le bloc est un lien ; sans `to`, un simple
 * élément décoratif (page de connexion).
 */
export default function Brand({ to, compact = false }) {
  const contenu = (
    <>
      <BrandMark />
      <span className="brand-word">
        Geo<span>Assist</span>
      </span>
    </>
  );

  const classes = `brand${compact ? " brand-compact" : ""}`;

  if (!to) {
    return <span className={classes}>{contenu}</span>;
  }

  return (
    <NavLink to={to} className={classes} aria-label="GeoAssist, accueil">
      {contenu}
    </NavLink>
  );
}
