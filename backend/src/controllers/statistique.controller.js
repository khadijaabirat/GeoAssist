const statistiqueService = require("../services/statistique.service");

async function getStatsParSecteur(req, res, next) {
  try {
    const stats = await statistiqueService.getStatsParSecteur(
      req.user,
      req.query
    );
    res.status(200).json(stats);
  } catch (err) {
    next(err);
  }
}

module.exports = { getStatsParSecteur };
