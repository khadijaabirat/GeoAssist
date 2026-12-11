import { useState } from "react";

import MapView from "../../components/MapView.jsx";

export default function TechnicienProximityPage() {
  const [radius, setRadius] = useState("10");

  return (
    <section className="page">
      <header className="page-header">
        <div>
          <h1>Recherche de proximité</h1>
          <p>
            Rayon de 0,1 à 50 km, jusqu’à 5 demandes triées par distance
            croissante.
          </p>
        </div>
      </header>

      <div className="grid">
        <article className="card stack">
          <label className="field">
            Rayon (km)
            <input
              type="number"
              min="0.1"
              max="50"
              step="0.1"
              value={radius}
              onChange={(event) => setRadius(event.target.value)}
            />
          </label>

          <button className="btn btn-primary" type="button" disabled>
            Rechercher
          </button>

          <p className="muted" style={{ margin: 0 }}>
            L’appel à <code>GET /api/interventions/proches</code> sera branché
            en GEOAS-77 (backend : GEOAS-48 / GEOAS-49).
          </p>

          <div className="empty-state">
            Aucune demande chargée.
            <br />
            Les résultats afficheront l’identifiant, le titre, le site, le
            secteur et la distance en km.
          </div>
        </article>

        <article className="card stack">
          <h2>Carte</h2>
          <MapView height={460} />
        </article>
      </div>
    </section>
  );
}
