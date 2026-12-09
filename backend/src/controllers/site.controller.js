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
      nom,
      adresse,
      req.user._id,   
      secteurId,
      location
    );

    res.status(201).json(site);
  } catch (err) {
    next(err);
  }
}

module.exports = { getSites, creerSite };
