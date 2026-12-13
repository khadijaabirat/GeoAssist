import { useEffect, useMemo, useState } from "react";

import { creerSite, listerSites, modifierSite } from "../../api/sites.js";
import { listerSecteurs } from "../../api/secteurs.js";
import ErrorBanner from "../../components/ErrorBanner.jsx";
import MapView from "../../components/MapView.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { messageErreurApi } from "../../utils/erreurs.js";
import { formatDate, latLngDepuisLocation, texteCoordonnees } from "../../utils/format.js";

function refId(valeur) {
  if (!valeur) return "";
  if (typeof valeur === "object" && valeur._id) return String(valeur._id);
  return String(valeur);
}

function positionSite(site) {
  return latLngDepuisLocation(site?.location);
}

export default function ClientSitesPage() {
  const { showToast } = useToast();

  const [sites, setSites] = useState([]);
  const [secteurs, setSecteurs] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  const [formOuvert, setFormOuvert] = useState(false);
  const [siteEnEdition, setSiteEnEdition] = useState(null);
  const [nom, setNom] = useState("");
  const [adresse, setAdresse] = useState("");
  const [secteurId, setSecteurId] = useState("");
  const [position, setPosition] = useState(null);
  const [erreurForm, setErreurForm] = useState("");
  const [enregistrement, setEnregistrement] = useState(false);
  const [focus, setFocus] = useState(null);

  useEffect(() => {
    let annule = false;

    async function charger() {
      setChargement(true);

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
          setErreur(messageErreurApi(err, "Impossible de charger tes sites."));
        }
      } finally {
        if (!annule) setChargement(false);
      }
    }

    charger();

    return () => {
      annule = true;
    };
  }, []);

  const secteursActifs = useMemo(
    () => secteurs.filter((secteur) => secteur.actif),
    [secteurs]
  );

  const points = useMemo(() => {
    const marqueurs = sites
      .map((site) => {
        const coordonnees = positionSite(site);
        if (!coordonnees) return null;

        return {
          id: site._id,
          position: coordonnees,
          label: site.nom,
          description: site.adresse,
        };
      })
      .filter(Boolean);

    if (formOuvert && !siteEnEdition && position) {
      marqueurs.push({
        id: "selection-site",
        position,
        label: "Position du nouveau site",
        color: "#8f3a1c",
        fillColor: "#c4552d",
        radius: 10,
      });
    }

    return marqueurs;
  }, [sites, formOuvert, siteEnEdition, position]);

  function libelleSecteur(id) {
    const secteur = secteurs.find((item) => String(item._id) === refId(id));
    return secteur ? secteur.libelle : "Secteur inconnu";
  }

  function codeSecteur(id) {
    const secteur = secteurs.find((item) => String(item._id) === refId(id));
    return secteur?.code || null;
  }

  function ouvrirCreation() {
    const premierPoint = sites.map(positionSite).find(Boolean) || null;

    setSiteEnEdition(null);
    setNom("");
    setAdresse("");
    setSecteurId(secteursActifs[0]?._id ? String(secteursActifs[0]._id) : "");
    setPosition(null);
    setErreurForm("");
    setFocus(premierPoint);
    setFormOuvert(true);
  }

  function ouvrirEdition(site) {
    setSiteEnEdition(site);
    setNom(site.nom || "");
    setAdresse(site.adresse || "");
    setSecteurId(refId(site.secteur));
    setPosition(positionSite(site));
    setErreurForm("");
    setFocus(positionSite(site));
    setFormOuvert(true);
  }

  function fermerFormulaire() {
    setFormOuvert(false);
    setSiteEnEdition(null);
    setNom("");
    setAdresse("");
    setSecteurId("");
    setPosition(null);
    setErreurForm("");
  }

  function handleClicCarte(coordonnees) {
    if (!formOuvert || siteEnEdition) return;
    setPosition(coordonnees);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setErreurForm("");

    if (!nom.trim() || !adresse.trim()) {
      setErreurForm("Le nom et l'adresse du site sont requis.");
      return;
    }

    if (!siteEnEdition) {
      if (!secteurId) {
        setErreurForm("Sélectionne un secteur actif pour le site.");
        return;
      }

      if (!position) {
        setErreurForm(
          "Clique sur la carte pour positionner le site avant l'enregistrement."
        );
        return;
      }
    }

    setEnregistrement(true);

    try {
      if (siteEnEdition) {
        const siteMisAJour = await modifierSite(siteEnEdition._id, {
          nom: nom.trim(),
          adresse: adresse.trim(),
        });

        setSites((courants) =>
          courants.map((site) =>
            site._id === siteMisAJour._id ? siteMisAJour : site
          )
        );
        setFocus(positionSite(siteMisAJour));
        showToast("Site mis à jour.", { type: "success" });
      } else {
        const siteCree = await creerSite({
          nom: nom.trim(),
          adresse: adresse.trim(),
          secteurId,
          location: {
            type: "Point",
            coordinates: [position[1], position[0]],
          },
        });

        setSites((courants) => [siteCree, ...courants]);
        setFocus(positionSite(siteCree));
        showToast("Site créé.", { type: "success" });
      }

      fermerFormulaire();
    } catch (err) {
      setErreurForm(
        messageErreurApi(err, "Impossible d'enregistrer le site.")
      );
    } finally {
      setEnregistrement(false);
    }
  }

  if (chargement) {
    return (
      <section className="page">
        <div className="page-loading">
          <span className="spinner" aria-hidden="true" />
          Chargement de tes sites…
        </div>
      </section>
    );
  }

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
          onClick={formOuvert ? fermerFormulaire : ouvrirCreation}
        >
          {formOuvert ? "Fermer" : "Nouveau site"}
        </button>
      </header>

      {erreur ? (
        <ErrorBanner error={erreur} onClose={() => setErreur("")} />
      ) : null}

      <div className="grid">
        <article className="card stack" style={{ gridColumn: "1 / -1" }}>
          <h2>Carte des sites</h2>
          <MapView
            points={points}
            focus={focus}
            onMapClick={formOuvert && !siteEnEdition ? handleClicCarte : null}
          />
          {formOuvert && !siteEnEdition ? (
            <p className="muted map-hint">
              Clique sur la carte pour placer le point GeoJSON du nouveau site.
              {position ? " Position sélectionnée." : " Aucune position sélectionnée."}
            </p>
          ) : (
            <p className="muted map-hint">
              {sites.length
                ? "Clique sur un marqueur pour afficher le site."
                : "Aucun site géolocalisé pour le moment."}
            </p>
          )}
        </article>

        {formOuvert ? (
          <article className="card stack" style={{ gridColumn: "1 / -1" }}>
            <h2>{siteEnEdition ? "Modifier le site" : "Nouveau site"}</h2>

            {erreurForm ? (
              <ErrorBanner error={erreurForm} onClose={() => setErreurForm("")} />
            ) : null}

            <form className="stack" onSubmit={handleSubmit}>
              <div className="form-grid">
                <label className="field">
                  Nom du site
                  <input
                    type="text"
                    value={nom}
                    onChange={(event) => setNom(event.target.value)}
                    maxLength={150}
                    required
                  />
                </label>

                <label className="field">
                  Adresse
                  <input
                    type="text"
                    value={adresse}
                    onChange={(event) => setAdresse(event.target.value)}
                    maxLength={255}
                    required
                  />
                </label>

                <label className="field">
                  Secteur
                  <select
                    value={secteurId}
                    onChange={(event) => setSecteurId(event.target.value)}
                    disabled={Boolean(siteEnEdition)}
                    required
                  >
                    <option value="">Sélectionner…</option>
                    {(siteEnEdition ? secteurs : secteursActifs).map((secteur) => (
                      <option key={secteur._id} value={secteur._id}>
                        {secteur.code} · {secteur.libelle}
                        {secteur.actif ? "" : " (inactif)"}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="field">
                  Coordonnées (longitude, latitude)
                  <input
                    type="text"
                    readOnly
                    value={
                      position
                        ? texteCoordonnees({
                            coordinates: [position[1], position[0]],
                          })
                        : "Clique sur la carte"
                    }
                  />
                </label>
              </div>

              {siteEnEdition ? (
                <p className="muted" style={{ margin: 0 }}>
                  Le secteur et la position sont figés après la création du
                  site. Seuls le nom et l'adresse sont modifiables.
                </p>
              ) : (
                <p className="muted" style={{ margin: 0 }}>
                  Seuls les secteurs actifs sont proposés à la création.
                </p>
              )}

              <div className="form-actions">
                <button
                  className="btn btn-secondary"
                  type="button"
                  onClick={fermerFormulaire}
                  disabled={enregistrement}
                >
                  Annuler
                </button>
                <button
                  className="btn btn-primary"
                  type="submit"
                  disabled={enregistrement}
                >
                  {enregistrement ? (
                    <>
                      <span className="spinner spinner-sm" aria-hidden="true" />
                      Enregistrement…
                    </>
                  ) : siteEnEdition ? (
                    "Enregistrer les modifications"
                  ) : (
                    "Créer le site"
                  )}
                </button>
              </div>
            </form>
          </article>
        ) : null}

        <article className="card stack" style={{ gridColumn: "1 / -1" }}>
          <h2>Sites enregistrés ({sites.length})</h2>

          {sites.length === 0 ? (
            <div className="empty-state">
              Aucun site enregistré. Crée ton premier site pour pouvoir
              signaler une intervention.
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Site</th>
                    <th>Adresse</th>
                    <th>Secteur</th>
                    <th>Coordonnées</th>
                    <th>Créé le</th>
                    <th aria-label="Actions" />
                  </tr>
                </thead>
                <tbody>
                  {sites.map((site) => {
                    const coordonnees = positionSite(site);

                    return (
                      <tr key={site._id}>
                        <td data-label="Site">
                          <strong>{site.nom}</strong>
                        </td>
                        <td data-label="Adresse">{site.adresse}</td>
                        <td data-label="Secteur">
                          {libelleSecteur(site.secteur)}
                          {codeSecteur(site.secteur) ? (
                            <span className="secteur-code">
                              {codeSecteur(site.secteur)}
                            </span>
                          ) : null}
                        </td>
                        <td className="cell-coords" data-label="Coordonnées">
                          {texteCoordonnees(site.location)}
                        </td>
                        <td data-label="Créé le">{formatDate(site.createdAt)}</td>
                        <td className="cell-actions">
                          <div className="actions">
                            <button
                              className="btn btn-secondary btn-sm"
                              type="button"
                              onClick={() => setFocus(coordonnees)}
                              disabled={!coordonnees}
                            >
                              Voir
                            </button>
                            <button
                              className="btn btn-secondary btn-sm"
                              type="button"
                              onClick={() => ouvrirEdition(site)}
                            >
                              Modifier
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </article>

        <article className="card stack" style={{ gridColumn: "1 / -1" }}>
          <h2>Règles métier</h2>
          <p className="muted" style={{ margin: 0 }}>
            Un client ne voit que ses propres sites. Le point GeoJSON et le
            secteur sont figés après la création ; seuls le nom et l'adresse
            restent modifiables.
          </p>
        </article>
      </div>
    </section>
  );
}
