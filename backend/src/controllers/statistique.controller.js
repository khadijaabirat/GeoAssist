const statistiqueService = require("../services/statistique.service");
 
async function getStatsParSecteur(req, res, next) {
  try {
    const stats = await statistiqueService.getStatsParSecteur(req.user._id, req.query);
    res.json(stats);
  } catch (err) {
    next(err);
  }
}

module.exports = { getStatsParSecteur };
