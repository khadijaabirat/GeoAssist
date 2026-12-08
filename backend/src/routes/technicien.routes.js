const router = require("express").Router();
const ApiError = require("../utils/ApiError");

// Contrat CDC (implémentation prévue) :
// PATCH /api/techniciens/me/position      -> GEOAS-45
// PATCH /api/techniciens/me/disponibilite -> GEOAS-46

// Garde-fou de scaffolding : à supprimer dès la première route réelle.
router.use((req, res, next) => {
  next(new ApiError(501, "Module techniciens non implémenté (GEOAS-45 / GEOAS-46)."));
});

module.exports = router;
