const router = require("express").Router();
const { getSecteurs } = require("../controllers/secteur.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const { roleGuard } = require("../middlewares/role.middleware");

router.get("/", authMiddleware, roleGuard(["client"]), getSecteurs);

module.exports = router;
