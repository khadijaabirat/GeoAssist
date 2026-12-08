import MapView from "../../components/MapView.jsx";

export default function ClientSitesPage() {
  return (
    <section className="page">
      <header className="page-header">
        <div>
          <h1>Mes sites</h1>
          <p>Consulte et localise tes sites de maintenance.</p>
        </div>
        <button
          className="btn btn-primary"
          type="button"
          disabled
          title="Disponible en GEOAS-72"
        >
          Nouveau site
        </button>
      </header>

      <div className="grid">
        <article className="card stack" style={{ gridColumn: "1 / -1" }}>
          <h2>Carte des sites</h2>
          <MapView />
          <p className="muted" style={{ margin: 0 }}>
            Les marqueurs seront chargés depuis <code>GET /api/sites</code>{" "}
            (GEOAS-72).
          </p>
        </article>

        <article className="card stack">
          <h2>Sites enregistrés</h2>
          <div className="empty-state">
            Aucun site chargé pour le moment.
            <br />
            La liste et le formulaire arrivent en GEOAS-72.
          </div>
        </article>

        <article className="card stack">
          <h2>Règles métier</h2>
          <p className="muted" style={{ margin: 0 }}>
            Un client ne voit que ses propres sites. Le point GeoJSON et le
            secteur sont figés après le premier signalement.
          </p>
        </article>
      </div>
    </section>
  );
}
