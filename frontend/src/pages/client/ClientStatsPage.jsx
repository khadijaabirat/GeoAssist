export default function ClientStatsPage() {
  return (
    <section className="page">
      <header className="page-header">
        <div>
          <h1>Statistiques</h1>
          <p>Indicateurs par secteur et par période.</p>
        </div>
      </header>

      <article className="card stack">
        <div className="toolbar">
          <label className="field">
            Du
            <input type="date" disabled />
          </label>
          <label className="field">
            Au
            <input type="date" disabled />
          </label>
          <button className="btn btn-primary" type="button" disabled>
            Actualiser
          </button>
        </div>

        <div className="grid">
          <div className="card">
            <p className="muted" style={{ marginTop: 0 }}>
              Total interventions
            </p>
            <strong>—</strong>
          </div>
          <div className="card">
            <p className="muted" style={{ marginTop: 0 }}>
              Terminées
            </p>
            <strong>—</strong>
          </div>
          <div className="card">
            <p className="muted" style={{ marginTop: 0 }}>
              Délai moyen
            </p>
            <strong>—</strong>
          </div>
        </div>

        <div className="empty-state">
          Les agrégations par secteur seront branchées en GEOAS-74 (API :
          GEOAS-64 à GEOAS-66).
        </div>
      </article>
    </section>
  );
}
