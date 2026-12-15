const router = require("express").Router();
const { getStatsParSecteur } = require("../controllers/statistique.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const { roleGuard } = require("../middlewares/role.middleware");
const { valider } = require("../middlewares/validate.middleware");
const { statistiquesQuerySchema } = require("../validators/request.validator");

router.get(
  "/secteurs",
  authMiddleware,
  roleGuard(["client"]),
  valider(statistiquesQuerySchema, "query"),
  getStatsParSecteur
);

module.exports = router;
