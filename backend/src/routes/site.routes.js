const router = require("express").Router();
const ApiError = require("../utils/ApiError");

// Contrat CDC (implémentation prévue) :
// GET   /api/sites     -> GEOAS-30
// POST  /api/sites     -> GEOAS-32 / GEOAS-33
// PATCH /api/sites/:id -> GEOAS-35 / GEOAS-36

// Garde-fou de scaffolding : à supprimer dès la première route réelle.
router.use((req, res, next) => {
  next(new ApiError(501, "Module sites non implémenté (GEOAS-30 à GEOAS-36)."));
});

module.exports = router;
