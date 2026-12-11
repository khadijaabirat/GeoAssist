import { useState } from "react";

import MapView from "../../components/MapView.jsx";

export default function TechnicienPositionPage() {
  const [position, setPosition] = useState(null);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  function locate() {
    setIsError(false);

    if (!navigator.geolocation) {
      setIsError(true);
      setMessage(
        "La géolocalisation n’est pas disponible dans ce navigateur. La sélection manuelle sur la carte sera ajoutée en GEOAS-76."
      );
      return;
    }

    setMessage("Récupération de la position...");

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setPosition([coords.latitude, coords.longitude]);
        setMessage(
          "Position récupérée. L’enregistrement côté serveur arrive en GEOAS-45."
        );
      },
      () => {
        setIsError(true);
        setMessage(
          "Autorisation refusée ou position indisponible. La sélection manuelle sur la carte sera ajoutée en GEOAS-76."
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  const points = position
    ? [
        {
          id: "me",
          position,
          label: "Ma position",
          description: "Position issue de navigator.geolocation",
        },
      ]
    : [];

  return (
    <section className="page">
      <header className="page-header">
        <div>
          <h1>Ma position et disponibilité</h1>
          <p>Enregistre ta dernière position et déclare ta disponibilité.</p>
        </div>
        <button className="btn btn-primary" type="button" onClick={locate}>
          Utiliser ma position
        </button>
      </header>

      <div className="grid">
        <article className="card stack">
          <h2>Position</h2>

          {message ? (
            <p className={`alert ${isError ? "alert-error" : "alert-info"}`}>
              {message}
            </p>
          ) : null}

          {position ? (
            <p className="muted" style={{ margin: 0 }}>
              Latitude : {position[0].toFixed(5)} — Longitude :{" "}
              {position[1].toFixed(5)}
            </p>
          ) : (
            <div className="empty-state">
              Aucune position enregistrée pour le moment.
            </div>
          )}

          <p className="muted" style={{ margin: 0 }}>
            L’API <code>PATCH /api/techniciens/me/position</code> sera branchée
            en GEOAS-76 (backend : GEOAS-45 / GEOAS-46).
          </p>
        </article>

        <article className="card stack">
          <h2>Carte</h2>
          <MapView
            key={position ? position.join(",") : "default"}
            center={position || undefined}
            zoom={position ? 15 : 12}
            points={points}
            height={460}
          />
        </article>
      </div>
    </section>
  );
}
