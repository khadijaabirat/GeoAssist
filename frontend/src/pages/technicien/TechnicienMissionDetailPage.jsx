import { Link, useParams } from "react-router-dom";

export default function TechnicienMissionDetailPage() {
  const { id } = useParams();

  return (
    <section className="page">
      <header className="page-header">
        <div>
          <h1>Mission {id}</h1>
          <p>Détail, notes, historique et actions terrain.</p>
        </div>
        <Link className="btn btn-secondary" to="/technicien/missions">
          Retour
        </Link>
      </header>

      <div className="grid">
        <article className="card stack">
          <h2>Informations</h2>
          <p className="muted" style={{ margin: 0 }}>
            Le détail de la mission sera chargé via{" "}
            <code>GET /api/interventions/{id}</code> en GEOAS-78.
          </p>
        </article>

        <article className="card stack">
          <h2>Actions</h2>
          <button className="btn btn-primary" type="button" disabled>
            Démarrer la mission
          </button>
          <button className="btn btn-secondary" type="button" disabled>
            Clôturer la mission
          </button>
          <p className="muted" style={{ margin: 0 }}>
            Les transitions démarrer/clôturer seront branchées en GEOAS-78
            (backend : GEOAS-54 / GEOAS-55).
          </p>
        </article>
      </div>
    </section>
  );
}
