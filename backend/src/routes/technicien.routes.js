const router = require("express").Router();
const { enregistrerPosition, declarerDisponibilite } = require("../controllers/technicien.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const { roleGuard } = require("../middlewares/role.middleware");
const { valider } = require("../middlewares/validate.middleware");
const {
  positionSchema,
  disponibiliteSchema,
} = require("../validators/request.validator");

router.patch(
  "/me/position",
  authMiddleware,
  roleGuard(["technicien"]),
  valider(positionSchema),
  enregistrerPosition
);
router.patch(
  "/me/disponibilite",
  authMiddleware,
  roleGuard(["technicien"]),
  valider(disponibiliteSchema),
  declarerDisponibilite
);

module.exports = router;
