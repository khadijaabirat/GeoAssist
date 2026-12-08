import { Link } from "react-router-dom";

export default function ClientInterventionsPage() {
  return (
    <section className="page">
      <header className="page-header">
        <div>
          <h1>Mes signalements</h1>
          <p>Filtre par statut et par secteur, puis ouvre le détail.</p>
        </div>
      </header>

      <article className="card stack">
        <div className="toolbar">
          <label className="field">
            Statut
            <select disabled defaultValue="">
              <option value="">Tous</option>
              <option value="a_prendre_en_charge">À prendre en charge</option>
              <option value="affectee">Affectée</option>
              <option value="en_cours">En cours</option>
              <option value="terminee">Terminée</option>
            </select>
          </label>

          <label className="field">
            Secteur
            <select disabled defaultValue="">
              <option value="">Tous</option>
            </select>
          </label>

          <button className="btn btn-primary" type="button" disabled>
            Filtrer
          </button>
        </div>

        <div className="empty-state">
          Aucun signalement chargé.
          <br />
          Les filtres combinés et la liste arrivent en GEOAS-73.
        </div>

        <p className="muted" style={{ margin: 0 }}>
          Exemple de fiche :{" "}
          <Link to="/client/interventions/demo">ouvrir le détail</Link>{" "}
          (squelette).
        </p>
      </article>
    </section>
  );
}
