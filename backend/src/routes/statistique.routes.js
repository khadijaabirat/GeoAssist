const router = require("express").Router();
const ApiError = require("../utils/ApiError");

// Contrat CDC (implémentation prévue) :
// GET /api/statistiques/secteurs -> GEOAS-64 / GEOAS-65 / GEOAS-66

// Garde-fou de scaffolding : à supprimer dès la première route réelle.
router.use((req, res, next) => {
  next(new ApiError(501, "Module statistiques non implémenté (GEOAS-64 à GEOAS-66)."));
});

module.exports = router;
