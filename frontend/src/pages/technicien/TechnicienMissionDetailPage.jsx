import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
  ajouterNote,
  changerStatut,
  getIntervention,
} from "../../api/interventions.js";
import ErrorBanner from "../../components/ErrorBanner.jsx";
import MapView from "../../components/MapView.jsx";
import StatutBadge from "../../components/StatutBadge.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { messageErreurApi } from "../../utils/erreurs.js";
import {
  formatDateHeure,
  latLngDepuisLocation,
  texteCoordonnees,
} from "../../utils/format.js";

export default function TechnicienMissionDetailPage() {
  const { id } = useParams();
  const { showToast } = useToast();

  const [mission, setMission] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [contenuNote, setContenuNote] = useState("");
  const [erreurNote, setErreurNote] = useState("");
  const [envoiNote, setEnvoiNote] = useState(false);
  const [action, setAction] = useState("");
  const [confirmationCloture, setConfirmationCloture] = useState(false);

  useEffect(() => {
    let annule = false;

    async function charger() {
      setChargement(true);
      setErreur("");

      try {
        const donnees = await getIntervention(id);
        if (!annule) setMission(donnees);
      } catch (err) {
        if (!annule && err?.response?.status !== 401) {
          setErreur(messageErreurApi(err, "Impossible de charger cette mission."));
        }
      } finally {
        if (!annule) setChargement(false);
      }
    }

    charger();

    return () => {
      annule = true;
    };
  }, [id]);

  async function rechargerMission() {
    const donnees = await getIntervention(id);
    setMission(donnees);
    return donnees;
  }

  async function handleChangerStatut(nouveauStatut) {
    setErreur("");
    setAction(nouveauStatut);

    try {
      await changerStatut(id, nouveauStatut);
      await rechargerMission();
      setConfirmationCloture(false);
      showToast(
        nouveauStatut === "en_cours"
          ? "Mission démarrée."
          : "Mission clôturée.",
        { type: "success" }
      );
    } catch (err) {
      setErreur(
        messageErreurApi(err, "Impossible de modifier le statut de la mission.")
      );
    } finally {
      setAction("");
    }
  }

  async function handleSubmitNote(event) {
    event.preventDefault();
    setErreurNote("");

    if (!contenuNote.trim()) {
      setErreurNote("Le contenu de la note est requis.");
      return;
    }

    if (contenuNote.length > 1000) {
      setErreurNote("La note ne peut pas dépasser 1000 caractères.");
      return;
    }

    setEnvoiNote(true);

    try {
      const donnees = await ajouterNote(id, contenuNote.trim());

      // La réponse contient les notes avec leurs auteurs peuplés.
      setMission((courant) =>
        courant ? { ...courant, notes: donnees.notes } : donnees
      );
      setContenuNote("");
      showToast("Note ajoutée au journal.", { type: "success" });
    } catch (err) {
      setErreurNote(messageErreurApi(err, "Impossible d'ajouter la note."));
    } finally {
      setEnvoiNote(false);
    }
  }

  if (chargement) {
    return (
      <section className="page">
        <div className="page-loading">
          <span className="spinner" aria-hidden="true" />
          Chargement de la mission…
        </div>
      </section>
    );
  }

  if (!mission) {
    return (
      <section className="page">
        <header className="page-header">
          <div>
            <h1>Mission introuvable</h1>
            <p>Cette mission n'existe pas ou ne t'est pas affectée.</p>
          </div>
          <Link className="btn btn-secondary" to="/technicien/missions">
            Retour
          </Link>
        </header>

        {erreur ? (
          <ErrorBanner error={erreur} onClose={() => setErreur("")} />
        ) : null}
      </section>
    );
  }

  const historique = mission.historique || [];
  const notes = mission.notes || [];
  const terminee = mission.statut === "terminee";
  const coordonnees = latLngDepuisLocation(mission.location);

  const points = coordonnees
    ? [
        {
          id: mission._id,
          position: coordonnees,
          label: mission.titre,
          description: mission.site?.nom || "",
          color: "#a94a1b",
          fillColor: "#e06a2f",
        },
      ]
    : [];

  return (
    <section className="page">
      <header className="page-header">
        <div>
          <h1>{mission.titre}</h1>
          <p>
            Mission du {formatDateHeure(mission.dateCreation)} ·{" "}
            <StatutBadge statut={mission.statut} />
          </p>
        </div>
        <Link className="btn btn-secondary" to="/technicien/missions">
          Retour
        </Link>
      </header>

      {erreur ? (
        <ErrorBanner error={erreur} onClose={() => setErreur("")} />
      ) : null}

      <div className="grid">
        <article className="card stack" style={{ gridColumn: "1 / -1" }}>
          <h2>Informations</h2>

          <dl className="detail-list">
            <div>
              <dt>Site</dt>
              <dd>
                <strong>{mission.site?.nom || "—"}</strong>
                <br />
                <span className="muted">{mission.site?.adresse || ""}</span>
              </dd>
            </div>

            <div>
              <dt>Secteur</dt>
              <dd>
                {mission.secteur?.libelle || "—"}
                {mission.secteur?.code ? (
                  <span className="secteur-code">{mission.secteur.code}</span>
                ) : null}
              </dd>
            </div>

            <div>
              <dt>Client</dt>
              <dd>{mission.client?.nom || "—"}</dd>
            </div>

            <div>
              <dt>Créée le</dt>
              <dd>{formatDateHeure(mission.dateCreation)}</dd>
            </div>

            <div>
              <dt>Clôturée le</dt>
              <dd>{formatDateHeure(mission.dateCloture)}</dd>
            </div>

            <div>
              <dt>Coordonnées</dt>
              <dd className="cell-coords">
                {texteCoordonnees(mission.location)}
              </dd>
            </div>
          </dl>

          <div>
            <h3 className="section-title">Description</h3>
            <p className="note-contenu">{mission.description}</p>
          </div>

          <div className="stack">
            <h3 className="section-title">Actions terrain</h3>

            {mission.statut === "affectee" ? (
              <div className="form-actions">
                <button
                  className="btn btn-primary"
                  type="button"
                  onClick={() => handleChangerStatut("en_cours")}
                  disabled={Boolean(action)}
                >
                  {action === "en_cours" ? (
                    <>
                      <span className="spinner spinner-sm" aria-hidden="true" />
                      Démarrage…
                    </>
                  ) : (
                    "Démarrer la mission"
                  )}
                </button>
              </div>
            ) : null}

            {mission.statut === "en_cours" ? (
              confirmationCloture ? (
                <div className="form-actions">
                  <span className="muted">
                    Confirmer la clôture de cette mission ?
                  </span>
                  <button
                    className="btn btn-secondary"
                    type="button"
                    onClick={() => setConfirmationCloture(false)}
                    disabled={Boolean(action)}
                  >
                    Annuler
                  </button>
                  <button
                    className="btn btn-primary"
                    type="button"
                    onClick={() => handleChangerStatut("terminee")}
                    disabled={Boolean(action)}
                  >
                    {action === "terminee" ? (
                      <>
                        <span
                          className="spinner spinner-sm"
                          aria-hidden="true"
                        />
                        Clôture…
                      </>
                    ) : (
                      "Confirmer la clôture"
                    )}
                  </button>
                </div>
              ) : (
                <div className="form-actions">
                  <button
                    className="btn btn-primary"
                    type="button"
                    onClick={() => setConfirmationCloture(true)}
                    disabled={Boolean(action)}
                  >
                    Clôturer la mission
                  </button>
                </div>
              )
            ) : null}

            {terminee ? (
              <div className="alert alert-info">
                Cette mission est terminée : les notes et les actions sont
                closes.
              </div>
            ) : null}
          </div>
        </article>

        <article className="card stack">
          <h2>Journal</h2>

          {historique.length === 0 ? (
            <div className="empty-state">Aucun historique enregistré.</div>
          ) : (
            <ul className="timeline">
              {historique.map((etape, index) => (
                <li
                  key={`${etape.statut}-${etape.date}-${index}`}
                  className="timeline-item"
                >
                  <div className="timeline-head">
                    <StatutBadge statut={etape.statut} />
                    <span className="muted">
                      {formatDateHeure(etape.date)}
                    </span>
                  </div>
                  <p className="muted" style={{ margin: 0 }}>
                    Par {etape.auteur?.nom || "utilisateur inconnu"}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </article>

        <article className="card stack">
          <h2>Notes ({notes.length})</h2>

          {notes.length === 0 ? (
            <div className="empty-state">Aucune note pour le moment.</div>
          ) : (
            <div className="note-list">
              {notes.map((note, index) => (
                <article key={`${note.date}-${index}`} className="note-item">
                  <header className="note-head">
                    <strong>{note.auteur?.nom || "Utilisateur"}</strong>
                    <span className="muted">
                      {formatDateHeure(note.date)}
                    </span>
                  </header>
                  <p className="note-contenu">{note.contenu}</p>
                </article>
              ))}
            </div>
          )}

          {terminee ? (
            <div className="alert alert-info">
              Les notes sont closes : cette mission est terminée.
            </div>
          ) : (
            <form className="stack" onSubmit={handleSubmitNote}>
              {erreurNote ? (
                <ErrorBanner
                  error={erreurNote}
                  onClose={() => setErreurNote("")}
                />
              ) : null}

              <label className="field">
                Nouvelle note
                <textarea
                  rows={3}
                  value={contenuNote}
                  onChange={(event) => setContenuNote(event.target.value)}
                  maxLength={1000}
                  required
                />
                <span className="counter">{contenuNote.length} / 1000</span>
              </label>

              <div className="form-actions">
                <button
                  className="btn btn-primary"
                  type="submit"
                  disabled={envoiNote || !contenuNote.trim()}
                >
                  {envoiNote ? (
                    <>
                      <span className="spinner spinner-sm" aria-hidden="true" />
                      Envoi…
                    </>
                  ) : (
                    "Ajouter la note"
                  )}
                </button>
              </div>
            </form>
          )}
        </article>

        <article className="card stack" style={{ gridColumn: "1 / -1" }}>
          <h2>Localisation</h2>
          {coordonnees ? (
            <MapView
              key={mission._id}
              center={coordonnees}
              zoom={15}
              points={points}
              focus={coordonnees}
              height={360}
            />
          ) : (
            <div className="empty-state">
              Aucune coordonnée disponible pour cette mission.
            </div>
          )}
        </article>
      </div>
    </section>
  );
}
