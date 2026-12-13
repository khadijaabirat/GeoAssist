const router = require("express").Router();
const {
  creerIntervention,
  getInterventions,
  getInterventionById,
  getInterventionsProches,
  prendreEnCharge,
  changerStatut,
  ajouterNote,
} = require("../controllers/intervention.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const { roleGuard } = require("../middlewares/role.middleware");
const { valider } = require("../middlewares/validate.middleware");
const {
  creerInterventionSchema,
  interventionsQuerySchema,
  prochesQuerySchema,
  priseEnChargeSchema,
  changerStatutSchema,
  ajouterNoteSchema,
} = require("../validators/request.validator");

router.post(
  "/",
  authMiddleware,
  roleGuard(["client"]),
  valider(creerInterventionSchema),
  creerIntervention
);
router.get(
  "/proches",
  authMiddleware,
  roleGuard(["technicien"]),
  valider(prochesQuerySchema, "query"),
  getInterventionsProches
);
router.get(
  "/",
  authMiddleware,
  roleGuard(["client", "technicien"]),
  valider(interventionsQuerySchema, "query"),
  getInterventions
);
router.get(
  "/:id",
  authMiddleware,
  roleGuard(["client", "technicien"]),
  getInterventionById
);
router.patch(
  "/:id/prise-en-charge",
  authMiddleware,
  roleGuard(["technicien"]),
  valider(priseEnChargeSchema),
  prendreEnCharge
);
router.patch(
  "/:id/statut",
  authMiddleware,
  roleGuard(["technicien"]),
  valider(changerStatutSchema),
  changerStatut
);
router.post(
  "/:id/notes",
  authMiddleware,
  roleGuard(["client", "technicien"]),
  valider(ajouterNoteSchema),
  ajouterNote
);
module.exports = router;
