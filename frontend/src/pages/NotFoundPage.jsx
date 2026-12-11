import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="login-wrap">
      <section className="card login-card stack" style={{ textAlign: "center" }}>
        <h1 style={{ margin: 0 }}>404</h1>
        <p className="muted">Cette page n’existe pas ou a été déplacée.</p>
        <Link className="btn btn-primary" to="/">
          Retour à l’accueil
        </Link>
      </section>
    </div>
  );
}
