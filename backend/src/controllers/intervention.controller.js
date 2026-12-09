const interventionService = require("../services/intervention.service");

async function creerIntervention(req, res, next) {
  try {
    const { siteId, titre, description } = req.body;
    const intervention = await interventionService.creerIntervention(
      req.user._id,
      siteId,
      titre,
      description
    ); 
    res.status(201).json(intervention);
  } catch (err) {
    next(err);
  }
}

module.exports = { creerIntervention };
