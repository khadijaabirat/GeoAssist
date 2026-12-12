import { Link } from "react-router-dom";

export default function TechnicienMissionsPage() {
  return (
    <section className="page">
      <header className="page-header">
        <div>
          <h1>Mes missions</h1>
          <p>Consulte tes missions, démarre-les et clôture-les.</p>
        </div>
      </header>

      <article className="card stack">
        <div className="empty-state">
          Aucune mission chargée.
          <br />
          La liste des missions et les actions démarrer/clôturer arrivent en
          GEOAS-78.
        </div>

        <p className="muted" style={{ margin: 0 }}>
          Exemple de fiche :{" "}
          <Link to="/technicien/missions/demo">ouvrir le détail</Link>{" "}
          (squelette).
        </p>
      </article>
    </section>
  );
}
