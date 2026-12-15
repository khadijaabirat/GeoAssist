import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  listerInterventionsProches,
  prendreEnCharge,
} from "../../api/interventions.js";
import ErrorBanner from "../../components/ErrorBanner.jsx";
import MapView from "../../components/MapView.jsx";
import StatutBadge from "../../components/StatutBadge.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { messageErreurApi } from "../../utils/erreurs.js";
import { latLngDepuisLocation } from "../../utils/format.js";

export default function TechnicienProximityPage() {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [rayon, setRayon] = useState("10");
  const [position, setPosition] = useState(() =>
    latLngDepuisLocation(user?.localisation)
  );
  const [disponible, setDisponible] = useState(Boolean(user?.disponible));
  const [resultats, setResultats] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [recherche, setRecherche] = useState(false);
  const [aRecherche, setARecherche] = useState(false);
  const [actionId, setActionId] = useState(null);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    let annule = false;

    refreshUser()
      .then((profil) => {
        if (annule) return;

        setPosition(latLngDepuisLocation(profil?.localisation));
        setDisponible(Boolean(profil?.disponible));
      })
      .catch(() => {
        // La position locale reste utilisée si le profil ne peut pas être
        // rechargé ; l'API renverra un message explicite à la recherche.
      })
      .finally(() => {
        if (!annule) setChargement(false);
      });

    return () => {
      annule = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleRecherche(event) {
    event.preventDefault();
    setErreur("");

    const valeur = Number(rayon);

    if (!Number.isFinite(valeur) || valeur < 0.1 || valeur > 50) {
      setErreur("Le rayon doit être compris entre 0,1 et 50 km.");
      return;
    }

    setRecherche(true);

    try {
      const donnees = await listerInterventionsProches({ rayon: valeur });
      setResultats(Array.isArray(donnees) ? donnees : []);
      setARecherche(true);
    } catch (err) {
      setResultats([]);
      setARecherche(true);
      setErreur(
        messageErreurApi(
          err,
          "Impossible de rechercher les interventions proches."
        )
      );
    } finally {
      setRecherche(false);
    }
  }

  async function handlePrendreEnCharge(intervention) {
    setErreur("");
    setActionId(intervention._id);

    try {
      await prendreEnCharge(intervention._id, Number(rayon));
      showToast(`Mission « ${intervention.titre} » prise en charge.`, {
        type: "success",
      });
      navigate(`/technicien/missions/${intervention._id}`);
    } catch (err) {
      setErreur(
        messageErreurApi(err, "Impossible de prendre en charge cette mission.")
      );
    } finally {
      setActionId(null);
    }
  }

  const points = [];

  if (position) {
    points.push({
      id: "ma-position",
      position,
      label: "Ma position",
      description: "Point de départ de la recherche",
      color: "#2a1d17",
      fillColor: "#5c4a3d",
    });
  }

  resultats.forEach((intervention) => {
    const coords = latLngDepuisLocation(intervention.location);

    if (coords) {
      points.push({
        id: intervention._id,
        position: coords,
        label: intervention.titre,
        description: `${intervention.site?.nom || "Site"} — ${
          intervention.distance !== undefined
            ? `${Number(intervention.distance).toFixed(1)} km`
            : ""
        }`,
        color: "#8f3a1c",
        fillColor: "#c4552d",
        radius: 8,
      });
    }
  });

  const pret = Boolean(position && disponible);

  return (
    <section className="page">
      <header className="page-header">
        <div>
          <h1>Recherche de proximité</h1>
          <p>
            Rayon de 0,1 à 50 km, jusqu'à 5 demandes triées par distance
            croissante.
          </p>
        </div>
        <Link className="btn btn-secondary" to="/technicien/position">
          Ma position
        </Link>
      </header>

      {erreur ? (
        <ErrorBanner error={erreur} onClose={() => setErreur("")} />
      ) : null}

      {!chargement && !pret ? (
        <div className="alert alert-info">
          {!position
            ? "Enregistre d'abord ta position pour rechercher des demandes proches."
            : "Déclare-toi disponible pour rechercher des demandes proches."}{" "}
          <Link to="/technicien/position">Ouvrir ma position</Link>
        </div>
      ) : null}

      <div className="grid">
        <article className="card stack">
          <form className="stack" onSubmit={handleRecherche}>
            <label className="field">
              Rayon (km)
              <input
                type="number"
                min="0.1"
                max="50"
                step="0.1"
                value={rayon}
                onChange={(event) => setRayon(event.target.value)}
                required
              />
            </label>

            <div className="form-actions">
              <button
                className="btn btn-primary"
                type="submit"
                disabled={recherche || chargement || !pret}
              >
                {recherche ? (
                  <>
                    <span className="spinner spinner-sm" aria-hidden="true" />
                    Recherche…
                  </>
                ) : (
                  "Rechercher"
                )}
              </button>
            </div>
          </form>

          <p className="muted" style={{ margin: 0 }}>
            {recherche
              ? "Recherche des demandes disponibles…"
              : aRecherche
                ? `${resultats.length} demande${
                    resultats.length > 1 ? "s" : ""
                  } trouvée${resultats.length > 1 ? "s" : ""} dans ce rayon.`
                : "Lance une recherche pour afficher les demandes disponibles."}
          </p>

          {recherche ? (
            <div className="page-loading">
              <span className="spinner" aria-hidden="true" />
              Chargement…
            </div>
          ) : aRecherche && resultats.length === 0 ? (
            <div className="empty-state">
              Aucune demande disponible dans ce rayon. Élargis la recherche ou
              réessaie plus tard.
            </div>
          ) : resultats.length > 0 ? (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Demande</th>
                    <th>Site</th>
                    <th>Secteur</th>
                    <th>Distance</th>
                    <th>Statut</th>
                    <th aria-label="Actions" />
                  </tr>
                </thead>
                <tbody>
                  {resultats.map((intervention) => (
                    <tr key={intervention._id}>
                      <td data-label="Demande">
                        <strong>{intervention.titre}</strong>
                        <div className="cell-note">
                          {intervention.description}
                        </div>
                      </td>
                      <td data-label="Site">{intervention.site?.nom || "—"}</td>
                      <td data-label="Secteur">
                        {intervention.secteur?.libelle || "—"}
                      </td>
                      <td data-label="Distance">
                        {intervention.distance !== undefined
                          ? `${Number(intervention.distance).toFixed(1)} km`
                          : "—"}
                      </td>
                      <td data-label="Statut">
                        <StatutBadge statut={intervention.statut} />
                      </td>
                      <td className="cell-actions">
                        <button
                          className="btn btn-primary btn-sm"
                          type="button"
                          onClick={() => handlePrendreEnCharge(intervention)}
                          disabled={actionId !== null}
                        >
                          {actionId === intervention._id
                            ? "Prise en charge…"
                            : "Prendre en charge"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </article>

        <article className="card stack">
          <h2>Carte</h2>
          <p className="muted" style={{ margin: 0 }}>
            Le repère graphite indique ta position, le cercle le rayon de
            recherche et les points safran les demandes disponibles.
          </p>
          <MapView
            key={position ? position.join(",") : "default"}
            center={position || undefined}
            zoom={position ? 13 : 12}
            points={points}
            focus={position}
            circle={
              position && Number(rayon) > 0
                ? { center: position, radius: Number(rayon) * 1000 }
                : null
            }
            height={460}
          />
        </article>
      </div>
    </section>
  );
}
