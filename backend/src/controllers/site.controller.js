const siteService = require("../services/site.service");

async function getSites(req, res, next) {
  try {
    const sites = await siteService.getSitesParClient(req.user._id);
    res.json(sites);
  } catch (err) {
    next(err);
  }
}

async function creerSite(req, res, next) {
  try {
    const { nom, adresse, secteurId, location } = req.body;
    const site = await siteService.creerSite(
      nom, adresse, req.user._id, secteurId, location
    );
    res.status(201).json(site);
  } catch (err) {
    next(err);
  }
}

async function modifierSite(req, res, next) {
  try {
    const { id } = req.params;
    const { nom, adresse } = req.body;
    const site = await siteService.modifierSite(id, req.user._id, nom, adresse);
    if (!site) {
      return res.status(404).json({ message: "Site non trouvé" });
    }
    return res.status(200).json(site);
  } catch (err) {
    next(err);
  }
}

module.exports = { getSites, creerSite, modifierSite };
