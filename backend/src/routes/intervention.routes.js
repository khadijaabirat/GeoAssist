const router = require("express").Router();
const ApiError = require("../utils/ApiError");

// Contrat CDC (implémentation prévue) :
// GET   /api/interventions                      -> GEOAS-42 / GEOAS-43
// POST  /api/interventions                      -> GEOAS-39 / GEOAS-40
// GET   /api/interventions/proches              -> GEOAS-48 / GEOAS-49
// GET   /api/interventions/:id                  -> GEOAS-43 / GEOAS-62
// PATCH /api/interventions/:id/prise-en-charge  -> GEOAS-51 / GEOAS-52
// PATCH /api/interventions/:id/statut           -> GEOAS-54 / GEOAS-55
// POST  /api/interventions/:id/notes            -> GEOAS-58 / GEOAS-59
//
// ⚠️ À l'implémentation : déclarer /proches AVANT /:id.

// Garde-fou de scaffolding : à supprimer dès la première route réelle.
router.use((req, res, next) => {
  next(new ApiError(501, "Module interventions non implémenté (GEOAS-39 à GEOAS-62)."));
});

module.exports = router;
