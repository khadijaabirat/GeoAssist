import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
  ajouterNote,
  getIntervention,
} from "../../api/interventions.js";
import ErrorBanner from "../../components/ErrorBanner.jsx";
import StatutBadge from "../../components/StatutBadge.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { messageErreurApi } from "../../utils/erreurs.js";
import { formatDateHeure, texteCoordonnees } from "../../utils/format.js";

export default function ClientInterventionDetailPage() {
  const { id } = useParams();
  const { showToast } = useToast();

  const [intervention, setIntervention] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [contenuNote, setContenuNote] = useState("");
  const [erreurNote, setErreurNote] = useState("");
  const [envoiNote, setEnvoiNote] = useState(false);

  useEffect(() => {
    let annule = false;

    async function charger() {
      setChargement(true);
      setErreur("");

      try {
        const donnees = await getIntervention(id);
        if (!annule) setIntervention(donnees);
      } catch (err) {
        if (!annule && err?.response?.status !== 401) {
          setErreur(
            messageErreurApi(err, "Impossible de charger ce signalement.")
          );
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

      // La réponse contient toutes les notes avec leurs auteurs peuplés :
      // on conserve l'historique déjà chargé et on remplace les notes.
      setIntervention((courant) =>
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
          Chargement du signalement…
        </div>
      </section>
    );
  }

  if (!intervention) {
    return (
      <section className="page">
        <header className="page-header">
          <div>
            <h1>Signalement introuvable</h1>
            <p>Ce signalement n'existe pas ou ne t'appartient pas.</p>
          </div>
          <Link className="btn btn-secondary" to="/client/interventions">
            Retour
          </Link>
        </header>

        {erreur ? (
          <ErrorBanner error={erreur} onClose={() => setErreur("")} />
        ) : null}
      </section>
    );
  }

  const historique = intervention.historique || [];
  const notes = intervention.notes || [];
  const terminee = intervention.statut === "terminee";

  return (
    <section className="page">
      <header className="page-header">
        <div>
          <h1>{intervention.titre}</h1>
          <p>
            Signalement du {formatDateHeure(intervention.dateCreation)} ·{" "}
            <StatutBadge statut={intervention.statut} />
          </p>
        </div>
        <Link className="btn btn-secondary" to="/client/interventions">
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
                <strong>{intervention.site?.nom || "—"}</strong>
                <br />
                <span className="muted">{intervention.site?.adresse || ""}</span>
              </dd>
            </div>

            <div>
              <dt>Secteur</dt>
              <dd>
                {intervention.secteur?.libelle || "—"}
                {intervention.secteur?.code ? (
                  <span className="secteur-code">
                    {intervention.secteur.code}
                  </span>
                ) : null}
              </dd>
            </div>

            <div>
              <dt>Technicien affecté</dt>
              <dd>{intervention.technicien?.nom || "Non affecté"}</dd>
            </div>

            <div>
              <dt>Créé le</dt>
              <dd>{formatDateHeure(intervention.dateCreation)}</dd>
            </div>

            <div>
              <dt>Clôturé le</dt>
              <dd>{formatDateHeure(intervention.dateCloture)}</dd>
            </div>

            <div>
              <dt>Coordonnées</dt>
              <dd className="cell-coords">
                {texteCoordonnees(intervention.location)}
              </dd>
            </div>
          </dl>

          <div>
            <h3 className="section-title">Description</h3>
            <p className="note-contenu">{intervention.description}</p>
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
                <article
                  key={`${note.date}-${index}`}
                  className="note-item"
                >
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
              Les notes sont closes : ce signalement est terminé.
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
      </div>
    </section>
  );
}
