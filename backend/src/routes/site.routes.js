const router = require("express").Router();
const { getSites, creerSite, modifierSite } = require("../controllers/site.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const { roleGuard } = require("../middlewares/role.middleware");
const { valider } = require("../middlewares/validate.middleware");
const {
  creerSiteSchema,
  modifierSiteSchema,
} = require("../validators/request.validator");

router.get("/", authMiddleware, roleGuard(["client"]), getSites);
router.post(
  "/",
  authMiddleware,
  roleGuard(["client"]),
  valider(creerSiteSchema),
  creerSite
);
router.patch(
  "/:id",
  authMiddleware,
  roleGuard(["client"]),
  valider(modifierSiteSchema),
  modifierSite
);

module.exports = router;
