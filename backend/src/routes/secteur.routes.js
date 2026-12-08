const router = require("express").Router();
const ApiError = require("../utils/ApiError");

// Contrat CDC (implémentation prévue) :
// GET /api/secteurs -> GEOAS-29

// Garde-fou de scaffolding : à supprimer dès la première route réelle.
router.use((req, res, next) => {
  next(new ApiError(501, "Module secteurs non implémenté (GEOAS-29)."));
});

module.exports = router;
