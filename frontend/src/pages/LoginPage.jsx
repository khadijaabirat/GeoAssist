import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import Brand from "../components/Brand.jsx";
import ErrorBanner from "../components/ErrorBanner";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext.jsx";
import { effacerFlash, lireFlash } from "../utils/flash.js";

function messageErreurConnexion(error) {
  if (error?.response?.status === 401) {
    return "Email ou mot de passe incorrect.";
  }

  if (!error?.response) {
    return "Impossible de joindre le serveur. Vérifie que le backend est démarré.";
  }

  return (
    error.response.data?.error?.message ||
    "La connexion a échoué. Merci de réessayer."
  );
}

export default function LoginPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { login } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const flashAffiche = useRef(false);

  useEffect(() => {
    if (flashAffiche.current) return;
    flashAffiche.current = true;

    const flash = lireFlash();
    effacerFlash();

    const message = flash?.message || location.state?.message;

    if (message) {
      showToast(message, { type: flash?.type || "success" });
    }

    // Évite de réafficher le message après un rafraîchissement.
    if (location.state?.message) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, location.state, navigate, showToast]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const user = await login(email, password);
      const accueil =
        user.role === "client" ? "/client/sites" : "/technicien/position";
      const destination = location.state?.from?.pathname || accueil;

      navigate(destination, { replace: true });
    } catch (err) {
      setError(messageErreurConnexion(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-wrap">
      <div className="login-stage">
        <aside className="login-aside">
          <span className="login-eyebrow">Maintenance de proximité</span>
          <h1>Le bon technicien, au bon endroit.</h1>
          <p className="login-lead">
            Signalez une panne, trouvez l'intervention la plus proche et suivez
            chaque étape jusqu'à la clôture.
          </p>
          <ul className="login-points">
            <li>
              <span>01</span> Sites cartographiés en GeoJSON
            </li>
            <li>
              <span>02</span> Recherche par rayon et disponibilité
            </li>
            <li>
              <span>03</span> Journal et notes partagés
            </li>
          </ul>
          <span className="login-aside-foot">
            GeoAssist · Plateforme d'interventions
          </span>
        </aside>

        <section className="card login-card stack">
          <header className="login-card-head">
            <Brand compact />
            <h2>Connexion</h2>
            <p className="muted">
              Accédez à votre espace client ou technicien.
            </p>
          </header>

          {error ? (
            <ErrorBanner error={error} onClose={() => setError("")} />
          ) : null}

          <form className="stack" onSubmit={handleSubmit}>
            <label className="field" htmlFor="email">
              E-mail
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </label>

            <label className="field" htmlFor="password">
              Mot de passe
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </label>

            <button
              className="btn btn-primary"
              type="submit"
              disabled={loading}
              style={{ width: "100%" }}
            >
              {loading ? (
                <>
                  <span className="spinner spinner-sm" aria-hidden="true" />
                  Connexion...
                </>
              ) : (
                "Se connecter"
              )}
            </button>
          </form>

          <div className="demo-box">
            <strong>Compte de démonstration</strong>
            <span>
              <code>client.alpha@geoassist.test</code> ·{" "}
              <code>Password123!</code>
            </span>
          </div>
        </section>
      </div>
    </div>
  );
}
