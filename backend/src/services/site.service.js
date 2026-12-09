const ApiError = require("../utils/ApiError");
const Site = require("../models/Site");
const Secteur = require("../models/Secteur");
 
async function getSitesParClient(clientId) {
  if (!clientId) {
    throw ApiError.badRequest("Identifiant client requis");
  }

  return Site.find({ client: clientId }).sort({ createdAt: -1 });
}

async function creerSite(nom, adresse, clientId, secteurId, location) {
  if (!nom || !adresse || !clientId || !secteurId || !location) {
    throw ApiError.badRequest("Tous les champs sont requis");
  }

  const secteur = await Secteur.findById(secteurId);
  if (!secteur) {
    throw ApiError.notFound("Secteur introuvable");
  }
  if (!secteur.actif) {
    throw ApiError.badRequest("Ce secteur est désactivé et ne peut pas être sélectionné");
  }

  const site = new Site({
    nom,
    adresse,
    client: clientId,
    secteur: secteurId,
    location,
  });

  await site.save();
  return site;
}

module.exports = { getSitesParClient, creerSite };
