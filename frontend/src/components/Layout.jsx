import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import Brand from "./Brand.jsx";
import ErrorBanner from "./ErrorBanner.jsx";

const CLIENT_LINKS = [
  { to: "/client/sites", label: "Sites" },
  { to: "/client/interventions", label: "Signalements" },
  { to: "/client/statistiques", label: "Statistiques" },
];

const TECHNICIEN_LINKS = [
  { to: "/technicien/position", label: "Position" },
  { to: "/technicien/proximite", label: "Proximité" },
  { to: "/technicien/missions", label: "Missions" },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState("");
  const [menuOuvert, setMenuOuvert] = useState(false);
  const [reduite, setReduite] = useState(false);

  useEffect(() => {
    function handleError(event) {
      setError(event.detail || "Erreur serveur");
    }

    window.addEventListener("geoassist:error", handleError);
    return () => window.removeEventListener("geoassist:error", handleError);
  }, []);

  // Ferme le tiroir mobile à chaque changement de page.
  useEffect(() => {
    setMenuOuvert(false);
  }, [location.pathname]);

  // Échap ferme le tiroir, et le défilement de la page est bloqué tant qu'il
  // est ouvert.
  useEffect(() => {
    if (!menuOuvert) return undefined;

    function handleKeyDown(event) {
      if (event.key === "Escape") setMenuOuvert(false);
    }

    const overflowPrecedent = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = overflowPrecedent;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOuvert]);

  const isTechnicien = user?.role === "technicien";
  const links = isTechnicien ? TECHNICIEN_LINKS : CLIENT_LINKS;

  const displayName =
    user?.nom || user?.name || user?.email || "Utilisateur";

  const initiale = String(displayName).trim().charAt(0).toUpperCase() || "G";

  function handleLogout() {
    logout();
    showToast("Déconnexion réussie.", { type: "success" });
    navigate("/login", { replace: true });
  }

  return (
    <div className={`app-shell${reduite ? " sidebar-reduite" : ""}`}>
      {menuOuvert ? (
        <button
          type="button"
          className="sidebar-backdrop"
          aria-label="Fermer le menu"
          onClick={() => setMenuOuvert(false)}
        />
      ) : null}

      <aside
        className={`sidebar${menuOuvert ? " is-open" : ""}`}
        aria-label="Navigation principale"
      >
        <div className="sidebar-head">
          <Brand to="/" />

          <button
            type="button"
            className="sidebar-toggle"
            aria-label={reduite ? "Déplier le menu" : "Réduire le menu"}
            aria-expanded={!reduite}
            onClick={() => setReduite((valeur) => !valeur)}
          >
            <span aria-hidden="true">{reduite ? "»" : "«"}</span>
          </button>

          <button
            type="button"
            className="sidebar-close"
            aria-label="Fermer le menu"
            onClick={() => setMenuOuvert(false)}
          >
            ×
          </button>
        </div>

        <nav className="side-nav" aria-label="Sections">
          {links.map((link, index) => (
            <NavLink
              key={link.to}
              to={link.to}
              title={link.label}
              onClick={() => setMenuOuvert(false)}
            >
              <span className="nav-index" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="nav-label">{link.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-foot">
          <span className="badge">
            {isTechnicien ? "Technicien" : "Client"}
          </span>

          <span className="user-chip">
            <span className="avatar" aria-hidden="true">
              {initiale}
            </span>
            <span className="user-name">{displayName}</span>
          </span>

          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={handleLogout}
            aria-label="Déconnexion"
          >
            <span className="logout-full">Déconnexion</span>
            <span className="logout-short" aria-hidden="true">
              ⏻
            </span>
          </button>
        </div>
      </aside>

      <div className="app-content">
        <header className="mobile-topbar">
          <button
            type="button"
            className="menu-toggle"
            aria-label="Ouvrir le menu"
            aria-expanded={menuOuvert}
            onClick={() => setMenuOuvert(true)}
          >
            ☰
          </button>

          <Brand to="/" compact />

          <span className="avatar" aria-hidden="true">
            {initiale}
          </span>
        </header>

        <main className="app-main">
          {error ? (
            <div className="global-banner">
              <ErrorBanner error={error} onClose={() => setError("")} />
            </div>
          ) : null}
          <Outlet />
        </main>
      </div>
    </div>
  );
}
