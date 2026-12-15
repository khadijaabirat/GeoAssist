import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import {
  creerIntervention,
  listerInterventions,
} from "../../api/interventions.js";
import { listerSecteurs } from "../../api/secteurs.js";
import { listerSites } from "../../api/sites.js";
import ErrorBanner from "../../components/ErrorBanner.jsx";
import StatutBadge from "../../components/StatutBadge.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { messageErreurApi } from "../../utils/erreurs.js";
import { formatDateHeure } from "../../utils/format.js";
import { STATUTS } from "../../utils/statuts.js";

const FILTRES_VIDES = { statut: "", secteur: "" };

export default function ClientInterventionsPage() {
  const { showToast } = useToast();

  const [interventions, setInterventions] = useState([]);
  const [secteurs, setSecteurs] = useState([]);
  const [sites, setSites] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [version, setVersion] = useState(0);

  const [statut, setStatut] = useState("");
  const [secteur, setSecteur] = useState("");
  const [filtres, setFiltres] = useState(FILTRES_VIDES);

  const [formOuvert, setFormOuvert] = useState(false);
  const [siteId, setSiteId] = useState("");
  const [titre, setTitre] = useState("");
  const [description, setDescription] = useState("");
  const [erreurForm, setErreurForm] = useState("");
  const [envoi, setEnvoi] = useState(false);

  useEffect(() => {
    let annule = false;

    async function chargerReferentiels() {
      try {
        const [sitesData, secteursData] = await Promise.all([
          listerSites(),
          listerSecteurs({ actif: "all" }),
        ]);

        if (annule) return;

        setSites(Array.isArray(sitesData) ? sitesData : []);
        setSecteurs(Array.isArray(secteursData) ? secteursData : []);
      } catch (err) {
        if (!annule && err?.response?.status !== 401) {
          setErreur(
            messageErreurApi(err, "Impossible de charger les référentiels.")
          );
        }
      }
    }

    chargerReferentiels();

    return () => {
      annule = true;
    };
  }, []);

  useEffect(() => {
    let annule = false;

    async function chargerInterventions() {
      setChargement(true);

      try {
        const params = {};
        if (filtres.statut) params.statut = filtres.statut;
        if (filtres.secteur) params.secteur = filtres.secteur;

        const donnees = await listerInterventions(params);

        if (!annule) {
          setInterventions(Array.isArray(donnees) ? donnees : []);
        }
      } catch (err) {
        if (!annule && err?.response?.status !== 401) {
          setErreur(
            messageErreurApi(err, "Impossible de charger tes signalements.")
          );
        }
      } finally {
        if (!annule) setChargement(false);
      }
    }

    chargerInterventions();

    return () => {
      annule = true;
    };
  }, [filtres, version]);

  const filtresActifs = Boolean(filtres.statut || filtres.secteur);

  const messageVide = useMemo(() => {
    if (filtresActifs) {
      return "Aucun signalement ne correspond à ces filtres.";
    }
    return "Aucun signalement pour le moment. Crée ton premier signalement.";
  }, [filtresActifs]);

  function appliquerFiltres(event) {
    event.preventDefault();
    setFiltres({ statut, secteur });
  }

  function reinitialiserFiltres() {
    setStatut("");
    setSecteur("");
    setFiltres(FILTRES_VIDES);
  }

  function ouvrirFormulaire() {
    setSiteId(sites[0]?._id ? String(sites[0]._id) : "");
    setTitre("");
    setDescription("");
    setErreurForm("");
    setFormOuvert(true);
  }

  function fermerFormulaire() {
    setFormOuvert(false);
    setSiteId("");
    setTitre("");
    setDescription("");
    setErreurForm("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setErreurForm("");

    if (!siteId) {
      setErreurForm("Sélectionne le site concerné par le signalement.");
      return;
    }

    if (!titre.trim() || !description.trim()) {
      setErreurForm("Le titre et la description sont requis.");
      return;
    }

    setEnvoi(true);

    try {
      await creerIntervention({
        siteId,
        titre: titre.trim(),
        description: description.trim(),
      });

      showToast("Signalement créé.", { type: "success" });
      fermerFormulaire();
      setVersion((valeur) => valeur + 1);
    } catch (err) {
      setErreurForm(
        messageErreurApi(err, "Impossible de créer le signalement.")
      );
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <section className="page">
      <header className="page-header">
        <div>
          <h1>Mes signalements</h1>
          <p>Filtre par statut et par secteur, puis ouvre le détail.</p>
        </div>
        <button
          className="btn btn-primary"
          type="button"
          onClick={formOuvert ? fermerFormulaire : ouvrirFormulaire}
          disabled={!formOuvert && sites.length === 0}
          title={
            sites.length === 0
              ? "Crée d'abord un site pour pouvoir signaler une intervention."
              : undefined
          }
        >
          {formOuvert ? "Fermer" : "Nouveau signalement"}
        </button>
      </header>

      {erreur ? (
        <ErrorBanner error={erreur} onClose={() => setErreur("")} />
      ) : null}

      <div className="grid">
        {formOuvert ? (
          <article className="card stack" style={{ gridColumn: "1 / -1" }}>
            <h2>Nouveau signalement</h2>

            {sites.length === 0 ? (
              <div className="alert alert-info">
                Crée d'abord un site dans <Link to="/client/sites">Mes sites</Link>{" "}
                avant de pouvoir signaler une intervention.
              </div>
            ) : null}

            {erreurForm ? (
              <ErrorBanner error={erreurForm} onClose={() => setErreurForm("")} />
            ) : null}

            <form className="stack" onSubmit={handleSubmit}>
              <div className="form-grid">
                <label className="field">
                  Site concerné
                  <select
                    value={siteId}
                    onChange={(event) => setSiteId(event.target.value)}
                    disabled={sites.length === 0}
                    required
                  >
                    <option value="">Sélectionner…</option>
                    {sites.map((site) => (
                      <option key={site._id} value={site._id}>
                        {site.nom} — {site.adresse}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="field">
                  Titre
                  <input
                    type="text"
                    value={titre}
                    onChange={(event) => setTitre(event.target.value)}
                    maxLength={200}
                    required
                  />
                </label>
              </div>

              <label className="field">
                Description
                <textarea
                  rows={4}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  maxLength={2000}
                  required
                />
                <span className="counter">{description.length} / 2000</span>
              </label>

              <p className="muted" style={{ margin: 0 }}>
                Le secteur et la position du signalement sont repris
                automatiquement depuis le site choisi.
              </p>

              <div className="form-actions">
                <button
                  className="btn btn-secondary"
                  type="button"
                  onClick={fermerFormulaire}
                  disabled={envoi}
                >
                  Annuler
                </button>
                <button
                  className="btn btn-primary"
                  type="submit"
                  disabled={envoi || sites.length === 0}
                >
                  {envoi ? (
                    <>
                      <span className="spinner spinner-sm" aria-hidden="true" />
                      Envoi…
                    </>
                  ) : (
                    "Envoyer le signalement"
                  )}
                </button>
              </div>
            </form>
          </article>
        ) : null}

        <article className="card stack" style={{ gridColumn: "1 / -1" }}>
          <form className="toolbar" onSubmit={appliquerFiltres}>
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

            <label className="field">
              Secteur
              <select
                value={secteur}
                onChange={(event) => setSecteur(event.target.value)}
              >
                <option value="">Tous</option>
                {secteurs.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.code} · {item.libelle}
                    {item.actif ? "" : " (inactif)"}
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
                onClick={reinitialiserFiltres}
              >
                Réinitialiser
              </button>
            ) : null}
          </form>

          <p className="muted" style={{ margin: 0 }}>
            {chargement
              ? "Chargement des signalements…"
              : `${interventions.length} signalement${
                  interventions.length > 1 ? "s" : ""
                } affiché${interventions.length > 1 ? "s" : ""}.`}
          </p>

          {chargement ? (
            <div className="page-loading">
              <span className="spinner" aria-hidden="true" />
              Chargement…
            </div>
          ) : interventions.length === 0 ? (
            <div className="empty-state">{messageVide}</div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Signalement</th>
                    <th>Site</th>
                    <th>Secteur</th>
                    <th>Statut</th>
                    <th>Créé le</th>
                    <th aria-label="Actions" />
                  </tr>
                </thead>
                <tbody>
                  {interventions.map((intervention) => (
                    <tr key={intervention._id}>
                      <td data-label="Signalement">
                        <strong>{intervention.titre}</strong>
                        <div className="cell-note">
                          {intervention.description}
                        </div>
                      </td>
                      <td data-label="Site">{intervention.site?.nom || "—"}</td>
                      <td data-label="Secteur">
                        {intervention.secteur?.libelle || "—"}
                      </td>
                      <td data-label="Statut">
                        <StatutBadge statut={intervention.statut} />
                      </td>
                      <td data-label="Créé le">
                        {formatDateHeure(intervention.dateCreation)}
                      </td>
                      <td className="cell-actions">
                        <Link
                          className="btn btn-secondary btn-sm"
                          to={`/client/interventions/${intervention._id}`}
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
      </div>
    </section>
  );
}
