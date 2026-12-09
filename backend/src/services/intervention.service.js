const ApiError = require("../utils/ApiError");
const interventionRepository = require("../repositories/intervention.repository");
const Site = require("../models/Site");
const Secteur = require("../models/Secteur");

async function creerIntervention(clientId, siteId, titre, description) {
  if (!clientId || !siteId || !titre) {
    throw ApiError.badRequest("Client, site et titre sont requis");
  }

  const site = await Site.findById(siteId);
  if (!site) {
    throw ApiError.notFound("Site introuvable");
  }

  if (site.client.toString() !== clientId) {
    throw ApiError.forbidden("Vous n'êtes pas le propriétaire de ce site");
  }

   const secteur = await Secteur.findById(site.secteur);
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

module.exports = { creerIntervention };
 