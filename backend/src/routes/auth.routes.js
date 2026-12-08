const router = require("express").Router();
const ApiError = require("../utils/ApiError");

// Contrat CDC (implémentation prévue) :
// POST /api/auth/login  -> GEOAS-24
// GET  /api/auth/me     -> GEOAS-25
// Expiration / déconnexion -> GEOAS-26

// Garde-fou de scaffolding : à supprimer dès la première route réelle.
router.use((req, res, next) => {
  next(new ApiError(501, "Module auth non implémenté (GEOAS-24 à GEOAS-26)."));
});

module.exports = router;
