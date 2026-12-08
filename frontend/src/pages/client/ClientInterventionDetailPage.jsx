import { Link, useParams } from "react-router-dom";

export default function ClientInterventionDetailPage() {
  const { id } = useParams();

  return (
    <section className="page">
      <header className="page-header">
        <div>
          <h1>Signalement {id}</h1>
          <p>Site, statut, journal et notes.</p>
        </div>
        <Link className="btn btn-secondary" to="/client/interventions">
          Retour
        </Link>
      </header>

      <div className="grid">
        <article className="card stack">
          <h2>Informations</h2>
          <p className="muted" style={{ margin: 0 }}>
            Le détail complet (site, secteur, statut, technicien affecté) sera
            chargé via <code>GET /api/interventions/{id}</code> en GEOAS-73.
          </p>
        </article>

        <article className="card stack">
          <h2>Journal</h2>
          <div className="empty-state">
            Historique et notes à venir (GEOAS-62 / GEOAS-73).
          </div>
        </article>
      </div>
    </section>
  );
}
