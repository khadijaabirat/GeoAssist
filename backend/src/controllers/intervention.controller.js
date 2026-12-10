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
    if(!intervention){
      return res.status(400).json({ message: "Impossible de créer l'intervention" });
    }
    res.status(201).json(intervention);
    
  } catch (err) {
    next(err);
  }
}

async function getInterventions(req, res, next) {
  try {
    const interventions = await interventionService.getInterventions(req.user, req.query);
    res.statut(200).json(interventions);
  } catch (err) {
    next(err);
  }
}

async function getInterventionById(req, res, next) {
  try {
    const intervention = await interventionService.getInterventionById(req.params.id, req.user);
    if(!intervention){
      return res.status(404).json({ message: "Intervention introuvable" });
    }
    res.status(200).json(intervention);
  } catch (err) {
    next(err);
  }
}



async function getInterventionsProches(req, res, next) {
  try {
    const interventions = await interventionService.getInterventionsProches(req.user, req.query);
    res.status(200).json(interventions);
  } catch (err) {
    next(err);
  }
}
 
async function prendreEnCharge(req, res, next) {
  try {
    const intervention = await interventionService.prendreEnCharge(req.user, req.params.id);
    res.status(200).json(intervention);
  } catch (err) {
    next(err);
  }
}


async function changerStatut(req, res, next) {
  try {
    const { statut } = req.body;
    const intervention = await interventionService.changerStatut(req.user, req.params.id, statut);
    res.json(intervention);
  } catch (err) {
    next(err);
  }
}
 
async function ajouterNote(req, res, next) {
  try {
    const { contenu } = req.body;
    const intervention = await interventionService.ajouterNote(req.user, req.params.id, contenu);
    res.status(201).json(intervention);
  } catch (err) {
    next(err);
  }
}


module.exports = { creerIntervention, getInterventions, getInterventionById ,getInterventionsProches,prendreEnCharge,changerStatut,ajouterNote};
