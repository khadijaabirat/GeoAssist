import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import { listerInterventions } from "../../api/interventions.js";
import ErrorBanner from "../../components/ErrorBanner.jsx";
import StatutBadge from "../../components/StatutBadge.jsx";
import { messageErreurApi } from "../../utils/erreurs.js";
import { formatDateHeure } from "../../utils/format.js";
import { STATUTS } from "../../utils/statuts.js";

const FILTRES_VIDES = { statut: "" };

export default function TechnicienMissionsPage() {
  const [missions, setMissions] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [version, setVersion] = useState(0);

  const [statut, setStatut] = useState("");
  const [filtres, setFiltres] = useState(FILTRES_VIDES);

  useEffect(() => {
    let annule = false;

    async function charger() {
      setChargement(true);
      setErreur("");

      try {
        const params = {};
        if (filtres.statut) params.statut = filtres.statut;

        const donnees = await listerInterventions(params);

        if (!annule) {
          setMissions(Array.isArray(donnees) ? donnees : []);
        }
      } catch (err) {
        if (!annule && err?.response?.status !== 401) {
          setErreur(messageErreurApi(err, "Impossible de charger tes missions."));
        }
      } finally {
        if (!annule) setChargement(false);
      }
    }

    charger();

    return () => {
      annule = true;
    };
  }, [filtres, version]);

  const filtresActifs = Boolean(filtres.statut);

  const messageVide = useMemo(() => {
    if (filtresActifs) {
      return "Aucune mission ne correspond à ce filtre.";
    }
    return "Aucune mission ne t'est affectée pour le moment. Consulte la recherche de proximité pour prendre une demande.";
  }, [filtresActifs]);

  function appliquerFiltre(event) {
    event.preventDefault();
    setFiltres({ statut });
  }

  function reinitialiserFiltre() {
    setStatut("");
    setFiltres(FILTRES_VIDES);
  }

  return (
    <section className="page">
      <header className="page-header">
        <div>
          <h1>Mes missions</h1>
          <p>Consulte tes missions, démarre-les et clôture-les.</p>
        </div>
        <div className="form-actions">
          <button
            className="btn btn-secondary"
            type="button"
            onClick={() => setVersion((valeur) => valeur + 1)}
            disabled={chargement}
          >
            {chargement ? "Chargement…" : "Actualiser"}
          </button>
          <Link className="btn btn-primary" to="/technicien/proximite">
            Chercher une demande
          </Link>
        </div>
      </header>

      {erreur ? (
        <ErrorBanner error={erreur} onClose={() => setErreur("")} />
      ) : null}

      <article className="card stack">
        <form className="toolbar" onSubmit={appliquerFiltre}>
          <label className="field">
            Statut
            <select
              value={statut}
              onChange={(event) => setStatut(event.target.value)}
            >
              <option value="">Tous</option>
              {STATUTS.map((item) => (
                <option key={item.valeur} value={item.valeur}>
                  {item.libelle}
                </option>
              ))}
            </select>
          </label>

          <button className="btn btn-primary" type="submit">
            Filtrer
          </button>

          {filtresActifs ? (
            <button
              className="btn btn-secondary"
              type="button"
              onClick={reinitialiserFiltre}
            >
              Réinitialiser
            </button>
          ) : null}
        </form>

        <p className="muted" style={{ margin: 0 }}>
          {chargement
            ? "Chargement des missions…"
            : `${missions.length} mission${missions.length > 1 ? "s" : ""} affichée${
                missions.length > 1 ? "s" : ""
              }.`}
        </p>

        {chargement ? (
          <div className="page-loading">
            <span className="spinner" aria-hidden="true" />
            Chargement…
          </div>
        ) : missions.length === 0 ? (
          <div className="empty-state">{messageVide}</div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Mission</th>
                  <th>Site</th>
                  <th>Secteur</th>
                  <th>Statut</th>
                  <th>Créée le</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {missions.map((mission) => (
                  <tr key={mission._id}>
                    <td data-label="Mission">
                      <strong>{mission.titre}</strong>
                      <div className="cell-note">{mission.description}</div>
                    </td>
                    <td data-label="Site">{mission.site?.nom || "—"}</td>
                    <td data-label="Secteur">
                      {mission.secteur?.libelle || "—"}
                    </td>
                    <td data-label="Statut">
                      <StatutBadge statut={mission.statut} />
                    </td>
                    <td data-label="Créée le">
                      {formatDateHeure(mission.dateCreation)}
                    </td>
                    <td className="cell-actions">
                      <Link
                        className="btn btn-secondary btn-sm"
                        to={`/technicien/missions/${mission._id}`}
                      >
                        Ouvrir
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </article>
    </section>
  );
}
