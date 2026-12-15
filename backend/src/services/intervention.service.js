const ApiError = require("../utils/ApiError");
const interventionRepository = require("../repositories/intervention.repository");
const siteRepository = require("../repositories/site.repository");
const secteurRepository = require("../repositories/secteur.repository");
const technicienRepository = require("../repositories/technicien.repository");
const {validerGeoJSONPoint,validerCoordonnees,} = require("../validators/geo.validator");

function refId(ref) {
  if (!ref) {
    return null;
  }
  if (typeof ref === "object" && ref._id) {
    return ref._id.toString();
  }
  return ref.toString();
}

function normaliserRayon(valeur) {
  const rayon = valeur === undefined || valeur === null || valeur === "" ? 50 : Number(valeur);

  if (!Number.isFinite(rayon) || rayon < 0.1 || rayon > 50) {
    throw ApiError.badRequest("Le rayon doit être compris entre 0,1 et 50 km");
  }

  return rayon;
}

function getCoordonneesTechnicien(user) {
  const coordinates = user.location && user.location.coordinates;

  if (!Array.isArray(coordinates) || coordinates.length !== 2) {
    throw ApiError.badRequest(
      "Position du technicien introuvable : enregistrez votre position avant de continuer"
    );
  }

  const coordonnees = coordinates.map(Number);
  validerCoordonnees(coordonnees);

  return coordonnees;
}

async function estClientProprietaire(intervention, userId) {
  if (intervention.client) {
    return refId(intervention.client) === userId.toString();
  }

  const site = await siteRepository.findById(intervention.site);
  return Boolean(site && site.client && site.client.toString() === userId.toString());
}

async function creerIntervention(clientId, siteId, titre, description) {
  if (!clientId || !siteId || !titre || !description || !String(description).trim()) {
    throw ApiError.badRequest("Client, site, titre et description sont requis");
  }

  const site = await siteRepository.findById(siteId);
  if (!site) {
    throw ApiError.notFound("Site introuvable");
  }

  validerGeoJSONPoint(site.location);

  if (site.client.toString() !== clientId.toString()) {
    throw ApiError.forbidden("Vous n'êtes pas le propriétaire de ce site");
  }

  const secteur = await secteurRepository.findById(site.secteur);
  if (!secteur || !secteur.actif) {
    throw ApiError.badRequest("Le secteur du site est inactif ou introuvable");
  }

  const now = new Date();
  const historique = [
    {
      statut: "a_prendre_en_charge",
      date: now,
      auteur: clientId,
    },
  ];

  const intervention = await interventionRepository.create({
    titre: String(titre).trim(),
    description: String(description).trim(),
    client: clientId,
    site: siteId,
    secteur: site.secteur,
    location: site.location,
    statut: "a_prendre_en_charge",
    historique,
    notes: [],
  });

  // Le client reçoit directement les références peuplées (site, secteur...).
  return (await interventionRepository.findById(intervention._id)) || intervention;
}

async function getInterventions(user, queryParams = {}) {
  const filter = {};

  if (user.role === "client") {
    filter.client = user._id;
  } else if (user.role === "technicien") {
    filter.technicien = user._id;
  } else {
    throw ApiError.forbidden("Rôle non autorisé");
  }

  if (queryParams.statut) {
    filter.statut = queryParams.statut;
  }

  if (queryParams.secteur) {
    filter.secteur = queryParams.secteur;
  }

  return interventionRepository.findAll(filter);
}

async function getInterventionById(id, user) {
  const intervention = await interventionRepository.findById(id);
  if (!intervention) {
    throw ApiError.notFound("Intervention introuvable");
  }

  const isClientAuteur =
    user.role === "client" && (await estClientProprietaire(intervention, user._id));

  const isTechnicienAffecte =
    user.role === "technicien" && refId(intervention.technicien) === user._id.toString();

  if (!isClientAuteur && !isTechnicienAffecte) {
    throw ApiError.forbidden("Vous n'avez pas accès à cette intervention");
  }

  return intervention;
}

async function getInterventionsProches(user, queryParams = {}) {
  if (user.role !== "technicien") {
    throw ApiError.forbidden("Réservé aux techniciens");
  }

  if (!user.disponible) {
    throw ApiError.forbidden(
      "Vous devez déclarer votre disponibilité pour rechercher des interventions"
    );
  }

  const missionActive = await interventionRepository.hasActiveMission(user._id);
  if (missionActive) {
    throw ApiError.conflict("Vous avez déjà une intervention active");
  }

  const [longitude, latitude] = getCoordonneesTechnicien(user);
  const rayonKm = normaliserRayon(queryParams.rayon);

  return interventionRepository.findProches(longitude, latitude, rayonKm * 1000);
}

async function prendreEnCharge(user, interventionId, rayonKm) {
  if (user.role !== "technicien") {
    throw ApiError.forbidden("Réservé aux techniciens");
  }
  if (!user.disponible) {
    throw ApiError.forbidden("Vous devez déclarer votre disponibilité");
  }

  getCoordonneesTechnicien(user);
  const rayon = normaliserRayon(rayonKm);

  const verrou = await technicienRepository.acquerirVerrouMission(user._id);
  if (!verrou) {
    throw ApiError.conflict("Vous avez déjà une intervention active");
  }

  try {
    const missionActive = await interventionRepository.hasActiveMission(user._id);
    if (missionActive) {
      throw ApiError.conflict("Vous avez déjà une intervention active");
    }

    const interventionsProches = await getInterventionsProches(user, { rayon });
    const estProche = interventionsProches.some(
      (intervention) => String(intervention._id) === String(interventionId)
    );

    if (!estProche) {
      throw ApiError.conflict(
        "Cette intervention ne figure plus parmi les interventions disponibles à proximité"
      );
    }

    const intervention = await interventionRepository.prendreEnCharge(
      interventionId,
      user._id
    );

    if (!intervention) {
      throw ApiError.conflict(
        "Intervention introuvable, déjà prise en charge ou hors rayon"
      );
    }

    return intervention;
  } catch (err) {
    await technicienRepository.libererVerrouMission(user._id);
    throw err;
  }
}

async function changerStatut(user, interventionId, nouveauStatut) {
  if (user.role !== "technicien") {
    throw ApiError.forbidden("Réservé aux techniciens");
  }

  const statutsAutorises = ["en_cours", "terminee"];

  if (!statutsAutorises.includes(nouveauStatut)) {
    throw ApiError.badRequest("Statut non autorisé (en_cours ou terminee)");
  }

  const intervention = await interventionRepository.findByIdRaw(interventionId);

  if (!intervention) {
    throw ApiError.notFound("Intervention introuvable");
  }

  if (!intervention.technicien) {
    throw ApiError.forbidden(
      "Aucun technicien n'est affecté à cette intervention"
    );
  }

  if (intervention.technicien.toString() !== user._id.toString()) {
    throw ApiError.forbidden(
      "Vous n'êtes pas le technicien affecté à cette intervention"
    );
  }

  if (nouveauStatut === "en_cours" && intervention.statut !== "affectee") {
    throw ApiError.conflict(
      "Impossible de démarrer : l'intervention doit être affectée"
    );
  }

  if (nouveauStatut === "terminee" && intervention.statut !== "en_cours") {
    throw ApiError.conflict(
      "Impossible de terminer : l'intervention doit être en cours"
    );
  }

  const resultat = await interventionRepository.changerStatut(
    interventionId,
    user._id,
    nouveauStatut
  );

  if (!resultat) {
    throw ApiError.conflict(
      "Le statut a changé ou la transition n'est plus autorisée"
    );
  }

  if (nouveauStatut === "terminee") {
    await technicienRepository.libererVerrouMission(user._id);
  }

  return resultat;
}

async function ajouterNote(user, interventionId, contenu) {
  if (!contenu || contenu.trim().length === 0) {
    throw ApiError.badRequest("Le contenu de la note est requis");
  }

  if (contenu.length > 1000) {
    throw ApiError.badRequest("La note ne peut pas dépasser 1000 caractères");
  }

  const intervention = await interventionRepository.findByIdRaw(interventionId);
  if (!intervention) {
    throw ApiError.notFound("Intervention introuvable");
  }

  const isClientAuteur =
    user.role === "client" && (await estClientProprietaire(intervention, user._id));

  const isTechnicienAffecte =
    user.role === "technicien" &&
    refId(intervention.technicien) === user._id.toString();

  if (!isClientAuteur && !isTechnicienAffecte) {
    throw ApiError.forbidden("Vous n'avez pas accès à cette intervention");
  }

  if (intervention.statut === "terminee") {
    throw ApiError.badRequest(
      "Impossible d'ajouter une note à une intervention terminée"
    );
  }

  const note = {
    auteur: user._id,
    contenu: contenu.trim(),
    date: new Date(),
  };

  return interventionRepository.ajouterNote(interventionId, note);
}

module.exports = {
  creerIntervention,
  getInterventions,
  getInterventionById,
  getInterventionsProches,
  prendreEnCharge,
  changerStatut,
  ajouterNote,
};
