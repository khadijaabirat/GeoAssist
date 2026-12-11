const secteurService = require("../services/secteur.service");

async function getSecteurs(req, res, next) {
  try {
    const secteurs = await secteurService.getSecteurs(req.query);
    res.status(200).json(secteurs);
  } catch (err) {
    next(err);
  }
}

module.exports = { getSecteurs };
