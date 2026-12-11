const router = require("express").Router();
const { getSites, creerSite, modifierSite } = require("../controllers/site.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const { roleGuard } = require("../middlewares/role.middleware");

router.get("/", authMiddleware, roleGuard(["client"]), getSites);
router.post("/", authMiddleware, roleGuard(["client"]), creerSite);
router.patch("/:id", authMiddleware, roleGuard(["client"]), modifierSite);

module.exports = router;
