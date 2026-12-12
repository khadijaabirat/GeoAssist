import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  declarerDisponibilite,
  enregistrerPosition,
} from "../../api/techniciens.js";
import ErrorBanner from "../../components/ErrorBanner.jsx";
import MapView from "../../components/MapView.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { messageErreurApi } from "../../utils/erreurs.js";
import { latLngDepuisLocation } from "../../utils/format.js";

export default function TechnicienPositionPage() {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();

  const [position, setPosition] = useState(() =>
    latLngDepuisLocation(user?.localisation)
  );
  const [positionEnregistree, setPositionEnregistree] = useState(() =>
    latLngDepuisLocation(user?.localisation)
  );
  const [disponible, setDisponible] = useState(Boolean(user?.disponible));
  const [chargement, setChargement] = useState(true);
  const [geolocalisation, setGeolocalisation] = useState(false);
  const [enregistrement, setEnregistrement] = useState(false);
  const [majDisponibilite, setMajDisponibilite] = useState(false);
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let annule = false;

    refreshUser()
      .then((profil) => {
        if (annule) return;

        const coords = latLngDepuisLocation(profil?.localisation);
        setPosition(coords);
        setPositionEnregistree(coords);
        setDisponible(Boolean(profil?.disponible));
      })
      .catch(() => {
        // Le profil stocké localement reste affiché ; l'erreur sera visible
        // au moment d'enregistrer une position.
      })
      .finally(() => {
        if (!annule) setChargement(false);
      });

    return () => {
      annule = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function utiliserMaPosition() {
    setErreur("");
    setMessage("");

    if (!navigator.geolocation) {
      setErreur(
        "La géolocalisation n'est pas disponible dans ce navigateur. Clique sur la carte pour choisir ta position."
      );
      return;
    }

    setGeolocalisation(true);

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setPosition([coords.latitude, coords.longitude]);
        setGeolocalisation(false);
        setMessage(
          "Position détectée. Enregistre-la pour la rendre disponible à la recherche de proximité."
        );
      },
      () => {
        setGeolocalisation(false);
        setErreur(
          "Autorisation refusée ou position indisponible. Clique sur la carte pour choisir ta position manuellement."
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  function choisirSurLaCarte(coords) {
    setErreur("");
    setPosition(coords);
    setMessage(
      "Position choisie sur la carte. Enregistre-la pour la rendre disponible."
    );
  }

  async function handleSubmitPosition(event) {
    event.preventDefault();
    setErreur("");
    setMessage("");

    if (!position) {
      setErreur("Choisis une position avant de l'enregistrer.");
      return;
    }

    setEnregistrement(true);

    try {
      await enregistrerPosition({
        type: "Point",
        coordinates: [position[1], position[0]],
      });
      await refreshUser();

      setPositionEnregistree(position);
      setMessage("Position enregistrée. Tu peux maintenant chercher des demandes proches.");
      showToast("Position enregistrée.", { type: "success" });
    } catch (err) {
      setErreur(messageErreurApi(err, "Impossible d'enregistrer la position."));
    } finally {
      setEnregistrement(false);
    }
  }

  async function basculerDisponibilite() {
    setErreur("");
    setMessage("");
    setMajDisponibilite(true);

    try {
      const profil = await declarerDisponibilite(!disponible);
      setDisponible(Boolean(profil.disponible));
      await refreshUser();

      showToast(
        profil.disponible
          ? "Tu es maintenant disponible."
          : "Tu es maintenant indisponible.",
        { type: "success" }
      );
    } catch (err) {
      setErreur(
        messageErreurApi(err, "Impossible de modifier la disponibilité.")
      );
    } finally {
      setMajDisponibilite(false);
    }
  }

  const points = position
    ? [
        {
          id: "ma-position",
          position,
          label: "Ma position",
          description: "Point utilisé pour la recherche de proximité",
          color: "#0d4431",
          fillColor: "#2f8f68",
        },
      ]
    : [];

  return (
    <section className="page">
      <header className="page-header">
        <div>
          <h1>Ma position et disponibilité</h1>
          <p>
            Enregistre ta dernière position et déclare ta disponibilité pour
            pouvoir prendre une mission.
          </p>
        </div>
        <div className="form-actions">
          <button
            className="btn btn-secondary"
            type="button"
            onClick={utiliserMaPosition}
            disabled={geolocalisation}
          >
            {geolocalisation ? "Localisation…" : "Utiliser ma position"}
          </button>
          <button
            className={`btn ${disponible ? "btn-secondary" : "btn-primary"}`}
            type="button"
            onClick={basculerDisponibilite}
            disabled={majDisponibilite || chargement}
          >
            {majDisponibilite
              ? "Mise à jour…"
              : disponible
                ? "Me déclarer indisponible"
                : "Me déclarer disponible"}
          </button>
        </div>
      </header>

      {erreur ? (
        <ErrorBanner error={erreur} onClose={() => setErreur("")} />
      ) : null}

      {message ? (
        <div className="alert alert-info">{message}</div>
      ) : null}

      <div className="grid">
        <article className="card stack">
          <h2>Position</h2>

          <p className="muted" style={{ margin: 0 }}>
            {chargement
              ? "Chargement de ton profil…"
              : positionEnregistree
                ? `Dernière position enregistrée : ${positionEnregistree[0].toFixed(
                    5
                  )}, ${positionEnregistree[1].toFixed(5)}`
                : "Aucune position enregistrée pour le moment."}
          </p>

          <form className="stack" onSubmit={handleSubmitPosition}>
            <p className="muted" style={{ margin: 0 }}>
              {position
                ? `Position sélectionnée : ${position[0].toFixed(
                    5
                  )}, ${position[1].toFixed(5)}`
                : "Clique sur la carte ou utilise ta position actuelle."}
            </p>

            <div className="form-actions">
              <button
                className="btn btn-primary"
                type="submit"
                disabled={enregistrement || !position}
              >
                {enregistrement ? (
                  <>
                    <span className="spinner spinner-sm" aria-hidden="true" />
                    Enregistrement…
                  </>
                ) : (
                  "Enregistrer la position"
                )}
              </button>
            </div>
          </form>

          <dl className="detail-list">
            <div>
              <dt>Disponibilité</dt>
              <dd>
                {disponible ? (
                  <span className="statut-badge statut-terminee">Disponible</span>
                ) : (
                  <span className="statut-badge statut-inconnu">
                    Indisponible
                  </span>
                )}
              </dd>
            </div>
          </dl>

          <p className="muted" style={{ margin: 0 }}>
            La recherche de proximité nécessite une position enregistrée et la
            disponibilité.{" "}
            <Link to="/technicien/proximite">Chercher des demandes proches</Link>
          </p>
        </article>

        <article className="card stack">
          <h2>Carte</h2>
          <p className="muted" style={{ margin: 0 }}>
            Clique sur la carte pour déplacer le point de référence.
          </p>
          <MapView
            key={position ? position.join(",") : "default"}
            center={position || undefined}
            zoom={position ? 15 : 12}
            points={points}
            onMapClick={choisirSurLaCarte}
            focus={position}
            height={460}
          />
        </article>
      </div>
    </section>
  );
}
