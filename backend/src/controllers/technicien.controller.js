const technicienService = require("../services/technicien.service");
 
async function enregistrerPosition(req, res, next) {
  try {
    const technicien = await technicienService.enregistrerPosition(req.user._id,req.body.location);
    res.status(200).json(technicien);
  } catch (err) {
    next(err);
  }
}
 
async function declarerDisponibilite(req, res, next) {
  try {
    const { disponible } = req.body;
    const technicien = await technicienService.declarerDisponibilite(req.user._id,disponible);
    res.status(200).json(technicien);
  } catch (err) {
    next(err);
  }
}

module.exports = { enregistrerPosition, declarerDisponibilite };
