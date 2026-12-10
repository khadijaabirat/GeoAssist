const ApiError = require("../utils/ApiError");
const interventionRepository = require("../repositories/intervention.repository");
const siteRepository = require("../repositories/site.repository");
const secteurRepository= require("../repositories/secteur.repository");
   
async function creerIntervention(clientId, siteId, titre, description) {
  if (!clientId || !siteId || !titre) {
    throw ApiError.badRequest("Client, site et titre sont requis");
  }

  const site = await siteRepository.findById(siteId);
  if (!site) {
    throw ApiError.notFound("Site introuvable");
  }

   if (site.client.toString() !== clientId) {
    throw ApiError.forbidden("Vous n'êtes pas le propriétaire de ce site");
  }

  const secteur = await secteurRepository.findById(site.secteur);
  if (!secteur || !secteur.actif) {
    throw ApiError.badRequest("Le secteur du site est inactif ou introuvable");
  }

  const now = new Date();
  const historique = [{
    statut: "a_prendre_en_charge",
    date: now,
    auteur: clientId
  }];

   return interventionRepository.create({
    site: siteId,
    titre,
    description: description || "",
    location: site.location,
    statut: "a_prendre_en_charge",
    historique,
    notes: []
  });
}

async function getInterventions(user, queryParams) {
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

   return interventionRepository.findAll(filter);
}



async function getInterventionById(id, user) {
  const intervention = await interventionRepository.findById(id);
  if (!intervention) {
    throw ApiError.notFound("Intervention introuvable");
  }

   const site = await siteRepository.findById(intervention.site);

  const isClientAuteur = user.role === "client" && site && site.client.toString() === user._id.toString();

  const isTechnicienAffecte = user.role === "technicien" && intervention.technicien && intervention.technicien.toString() === user._id.toString();

  if (!isClientAuteur && !isTechnicienAffecte) {
    throw ApiError.forbidden("Vous n'avez pas accès à cette intervention");
  }

  return intervention;
}

  
async function getInterventionsProches(user, queryParams) {
  if (user.role !== "technicien") {
    throw ApiError.forbidden("Réservé aux techniciens");
  }

  if (!user.disponible) {
    throw ApiError.forbidden("Vous devez déclarer votre disponibilité pour rechercher des interventions");
  }
 const missionActive =
    await interventionRepository.hasActiveMission(user._id);

  if (missionActive) {
    throw ApiError.conflict(
      "Vous avez déjà une intervention active"
    );
  }
  const { longitude, latitude, rayon } = queryParams;

  if (longitude === undefined || latitude === undefined) {
    throw ApiError.badRequest("Coordonnées du technicien requises (longitude, latitude)");
  }

    const lon = Number(longitude);
  const lat = Number(latitude);

  if (lon < -180 || lon > 180 || lat < -90 || lat > 90) {
    throw ApiError.badRequest("Coordonnées invalides");
  }

    const rayonKm = rayon === undefined ? 50 : Number(rayon);

  if (!Number.isFinite(rayonKm) || rayonKm < 0.1 || rayonKm > 50) {
    throw ApiError.badRequest("Le rayon doit être compris entre 0.1 et 50 km");
  }

  const distanceMax = rayonKm * 1000;

  return interventionRepository.findProches(lon, lat, distanceMax);
}


async function prendreEnCharge(user, interventionId, rayonKm = 50) {
  if (user.role !== "technicien") {
    throw ApiError.forbidden("Réservé aux techniciens");
  }
  if (!user.disponible) {
    throw ApiError.forbidden("Vous devez déclarer votre disponibilité");
  }
   const missionActive =
    await interventionRepository.hasActiveMission(user._id);

  if (missionActive) {
    throw ApiError.conflict(
      "Vous avez déjà une intervention active"
    );
  }
   if (!user.location || !user.location.coordinates || user.location.coordinates.length !== 2  ) {
    throw ApiError.badRequest("Position du technicien introuvable");
  }

  if (!Number.isFinite(rayonKm) || rayonKm < 0.1 || rayonKm > 50 ) {
    throw ApiError.badRequest("Rayon invalide");
  }
  const interventions = await getInterventionsProches(user, {
    rayon: rayonKm
  });
    const interventionExiste = interventions.some((intervention) =>intervention._id.toString() === interventionId.toString());

  if (!interventionExiste) {
    throw ApiError.conflict(
      "Cette intervention ne figure plus parmi les interventions disponibles à proximité"
    );
  }
  const intervention =await interventionRepository.prendreEnCharge(
      interventionId,
      user._id, 
    );

  if (!intervention) {
    throw ApiError.conflict("Intervention introuvable, déjà prise en charge ou hors rayon"
    );
  }

  return intervention;
}

async function changerStatut(user, interventionId, nouveauStatut) {
  if (user.role !== "technicien") {
    throw ApiError.forbidden("Réservé aux techniciens");
  }

  const statutsAutorises = ["en_cours", "terminee"];

  if (!statutsAutorises.includes(nouveauStatut)) {
    throw ApiError.badRequest(
      "Statut non autorisé (en_cours ou terminee)"
    );
  }

  const intervention = await interventionRepository.findById(interventionId);

  if (!intervention) {
    throw ApiError.notFound("Intervention introuvable");
  }

  if (intervention.technicien.toString() !== user._id.toString()) {
    throw ApiError.forbidden(
      "Vous n'êtes pas le technicien affecté à cette intervention"
    );
  }

  if (
    nouveauStatut === "en_cours" &&
    intervention.statut !== "affectee"
  ) {
    throw ApiError.conflict(
      "Impossible de démarrer : l'intervention doit être affectée"
    );
  }

  if (
    nouveauStatut === "terminee" &&
    intervention.statut !== "en_cours"
  ) {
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

  return resultat;
}
 
 
 
async function ajouterNote(user, interventionId, contenu) {
  if (!contenu || contenu.trim().length === 0) {
    throw ApiError.badRequest("Le contenu de la note est requis");
  }

  if (contenu.length > 1000) {
    throw ApiError.badRequest("La note ne peut pas dépasser 1000 caractères");
  }

  const intervention = await interventionRepository.findById(interventionId);
  if (!intervention) {
    throw ApiError.notFound("Intervention introuvable");
  } 

  const site = await siteRepository.findById(intervention.site);
  const isClientAuteur = user.role === "client" && site && site.client.toString() === user._id.toString();

  const isTechnicienAffecte = user.role === "technicien" && intervention.technicien && intervention.technicien.toString() === user._id.toString();

  if (!isClientAuteur && !isTechnicienAffecte) {
    throw ApiError.forbidden("Vous n'avez pas accès à cette intervention");
  }

   if (intervention.statut === "terminee") {
    throw ApiError.badRequest("Impossible d'ajouter une note à une intervention terminée");
  }

  const note = {
    auteur: user._id,
    contenu: contenu.trim(),
    date: new Date()
  };

  return interventionRepository.ajouterNote(interventionId, note);
}


module.exports = { creerIntervention, getInterventions, getInterventionById,getInterventionsProches,prendreEnCharge,changerStatut , ajouterNote};
