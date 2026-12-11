const ApiError = require("../utils/ApiError");
const siteRepository = require("../repositories/site.repository");
const secteurRepository = require("../repositories/secteur.repository");
const { validerGeoJSONPoint } = require("../validators/geo.validator");

async function getSitesParClient(clientId) {
  if (!clientId) {
    throw ApiError.badRequest("Identifiant client requis");
  }
  return siteRepository.findByClient(clientId);
}

async function creerSite(nom, adresse, clientId, secteurId, location) {
  if (!nom || !adresse || !clientId || !secteurId || !location) {
    throw ApiError.badRequest("Tous les champs sont requis");
  }

  validerGeoJSONPoint(location);

  const secteur = await secteurRepository.findById(secteurId);
  if (!secteur) {
    throw ApiError.notFound("Secteur introuvable");
  }
  if (!secteur.actif) {
    throw ApiError.badRequest(
      "Ce secteur est désactivé et ne peut pas être sélectionné"
    );
  }

  return siteRepository.create({
    nom,
    adresse,
    client: clientId,
    secteur: secteurId,
    location,
  });
}

async function modifierSite(siteId, clientId, nom, adresse) {
  if (!siteId || !clientId) {
    throw ApiError.badRequest("Identifiants requis");
  }

  const site = await siteRepository.findById(siteId);
  if (!site) {
    throw ApiError.notFound("Site introuvable");
  }

  if (site.client.toString() !== clientId.toString()) {
    throw ApiError.forbidden("Vous n'êtes pas le propriétaire de ce site");
  }

  const updates = {};
  if (nom) updates.nom = nom;
  if (adresse) updates.adresse = adresse;

  return siteRepository.update(siteId, updates);
}

module.exports = { getSitesParClient, creerSite, modifierSite };
