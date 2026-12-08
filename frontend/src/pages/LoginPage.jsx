import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext.jsx";

export default function LoginPage() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const loggedUser = await login(email.trim().toLowerCase(), password);
      const fallback =
        loggedUser?.role === "technicien" ? "/technicien/missions" : "/client/sites";
      const destination = location.state?.from?.pathname || fallback;
      navigate(destination, { replace: true });
    } catch (err) {
      setError(
        err?.response?.data?.error?.message ||
          "Connexion impossible. Vérifie tes identifiants."
      );
    } finally {
      setSubmitting(false);
    }
  }

  const busy = submitting || loading;

  return (
    <div className="login-wrap">
      <section className="card login-card stack">
        <div>
          <h1 style={{ margin: 0 }}>
            Geo<span style={{ color: "var(--accent-strong)" }}>Assist</span>
          </h1>
          <p className="muted" style={{ marginTop: 8 }}>
            Connecte-toi à ton espace Client ou Technicien.
          </p>
        </div>

        {error ? (
          <p className="alert alert-error" role="alert">
            {error}
          </p>
        ) : null}

        <form className="stack" onSubmit={handleSubmit}>
          <label className="field">
            Adresse e-mail
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              placeholder="prenom.nom@exemple.com"
              required
            />
          </label>

          <label className="field">
            Mot de passe
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              placeholder="••••••••"
              required
            />
          </label>

          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? "Connexion..." : "Se connecter"}
          </button>
        </form>

        <p className="muted" style={{ margin: 0, fontSize: 13 }}>
          Les comptes de démonstration seront disponibles après le script de seed
          (GEOAS-81 / GEOAS-82).
        </p>
      </section>
    </div>
  );
}
