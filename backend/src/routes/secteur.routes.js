const router = require("express").Router();
const { getSecteurs } = require("../controllers/secteur.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const { roleGuard } = require("../middlewares/role.middleware");
const { valider } = require("../middlewares/validate.middleware");
const { secteursQuerySchema } = require("../validators/request.validator");

router.get(
  "/",
  authMiddleware,
  roleGuard(["client"]),
  valider(secteursQuerySchema, "query"),
  getSecteurs
);

module.exports = router;
