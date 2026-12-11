import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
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
  const [error, setError] = useState("");

  useEffect(() => {
    function handleError(event) {
      setError(event.detail || "Erreur serveur");
    }

    window.addEventListener("geoassist:error", handleError);
    return () => window.removeEventListener("geoassist:error", handleError);
  }, []);

  const isTechnicien = user?.role === "technicien";
  const links = isTechnicien ? TECHNICIEN_LINKS : CLIENT_LINKS;

  const displayName =
    user?.nom || user?.name || user?.email || "Utilisateur";

  function handleLogout() {
    logout();
    showToast("Déconnexion réussie.", { type: "success" });
    navigate("/login", { replace: true });
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <NavLink to="/" className="brand">
          Geo<span>Assist</span>
        </NavLink>

        <nav className="main-nav" aria-label="Navigation principale">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                isActive ? "active" : undefined
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="header-user">
          <span className="badge">
            {isTechnicien ? "Technicien" : "Client"}
          </span>

          <span>{displayName}</span>

          <button
            type="button"
            className="btn btn-ghost"
            onClick={handleLogout}
          >
            Déconnexion
          </button>
        </div>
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
  );
}