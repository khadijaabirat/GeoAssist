import { useEffect, useMemo, useState } from "react";

import { statsParSecteur } from "../../api/statistiques.js";
import ErrorBanner from "../../components/ErrorBanner.jsx";
import { messageErreurApi } from "../../utils/erreurs.js";
import { dateIlYA, dateInputValue, formatDuree } from "../../utils/format.js";

function calculerResume(lignes) {
  const total = lignes.reduce(
    (somme, ligne) => somme + (Number(ligne.total) || 0),
    0
  );
  const terminees = lignes.reduce(
    (somme, ligne) => somme + (Number(ligne.terminees) || 0),
    0
  );

  let sommeDurees = 0;
  let poids = 0;

  lignes.forEach((ligne) => {
    if (ligne.delaiMoyen === null || ligne.delaiMoyen === undefined) return;

    const nombre = Number(ligne.terminees) || 0;
    if (nombre <= 0) return;

    sommeDurees += Number(ligne.delaiMoyen) * nombre;
    poids += nombre;
  });

  return {
    total,
    terminees,
    delaiMoyen: poids > 0 ? sommeDurees / poids : null,
  };
}

export default function ClientStatsPage() {
  const [dateDebut, setDateDebut] = useState(() => dateIlYA(30));
  const [dateFin, setDateFin] = useState(() => dateInputValue());
  const [lignes, setLignes] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [dejaCharge, setDejaCharge] = useState(false);

  const resume = useMemo(() => calculerResume(lignes), [lignes]);

  async function chargerStats(debut = dateDebut, fin = dateFin) {
    if (!debut || !fin) {
      setErreur("Les deux dates sont obligatoires.");
      return;
    }

    if (debut > fin) {
      setErreur("La date de début doit être avant la date de fin.");
      return;
    }

    setErreur("");
    setChargement(true);

    try {
      const donnees = await statsParSecteur({
        dateDebut: debut,
        dateFin: fin,
      });

      setLignes(Array.isArray(donnees) ? donnees : []);
      setDejaCharge(true);
    } catch (err) {
      if (err?.response?.status !== 401) {
        setErreur(
          messageErreurApi(err, "Impossible de charger les statistiques.")
        );
      }
    } finally {
      setChargement(false);
    }
  }

  useEffect(() => {
    chargerStats();
    // Chargement initial uniquement : les mises à jour passent par le bouton.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSubmit(event) {
    event.preventDefault();
    chargerStats();
  }

  return (
    <section className="page">
      <header className="page-header">
        <div>
          <h1>Statistiques</h1>
          <p>Indicateurs par secteur et par période de signalement.</p>
        </div>
      </header>

      {erreur ? (
        <ErrorBanner error={erreur} onClose={() => setErreur("")} />
      ) : null}

      <div className="grid">
        <article className="card stack" style={{ gridColumn: "1 / -1" }}>
          <form className="toolbar" onSubmit={handleSubmit}>
            <label className="field">
              Du
              <input
                type="date"
                value={dateDebut}
                max={dateFin || undefined}
                onChange={(event) => setDateDebut(event.target.value)}
                required
              />
            </label>

            <label className="field">
              Au
              <input
                type="date"
                value={dateFin}
                min={dateDebut || undefined}
                onChange={(event) => setDateFin(event.target.value)}
                required
              />
            </label>

            <button
              className="btn btn-primary"
              type="submit"
              disabled={chargement}
            >
              {chargement ? (
                <>
                  <span className="spinner spinner-sm" aria-hidden="true" />
                  Actualisation…
                </>
              ) : (
                "Actualiser"
              )}
            </button>
          </form>

          <div className="grid">
            <div className="card stat-card">
              <p className="muted">Total interventions</p>
              <strong>{dejaCharge ? resume.total : "—"}</strong>
            </div>
            <div className="card stat-card">
              <p className="muted">Terminées</p>
              <strong>{dejaCharge ? resume.terminees : "—"}</strong>
            </div>
            <div className="card stat-card">
              <p className="muted">Délai moyen</p>
              <strong>
                {dejaCharge ? formatDuree(resume.delaiMoyen) : "—"}
              </strong>
            </div>
          </div>

          {chargement && !dejaCharge ? (
            <div className="page-loading">
              <span className="spinner" aria-hidden="true" />
              Chargement des statistiques…
            </div>
          ) : erreur && !dejaCharge ? null : lignes.length === 0 ? (
            <div className="empty-state">
              Aucune intervention sur cette période.
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Secteur</th>
                    <th>Total</th>
                    <th>Terminées</th>
                    <th>Délai moyen</th>
                  </tr>
                </thead>
                <tbody>
                  {lignes.map((ligne, index) => (
                    <tr key={`${ligne.secteur || "secteur"}-${index}`}>
                      <td data-label="Secteur">{ligne.secteur || "Secteur inconnu"}</td>
                      <td data-label="Total">{ligne.total ?? 0}</td>
                      <td data-label="Terminées">{ligne.terminees ?? 0}</td>
                      <td data-label="Délai moyen">
                        {ligne.delaiMoyen === null ||
                        ligne.delaiMoyen === undefined ? (
                          <span className="muted">Non renseigné</span>
                        ) : (
                          formatDuree(ligne.delaiMoyen)
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <p className="muted" style={{ margin: 0 }}>
            Seules les interventions de ton compte sont comptabilisées. Le
            délai moyen est calculé sur les interventions terminées, en
            minutes.
          </p>
        </article>
      </div>
    </section>
  );
}
