const router = require("express").Router();
const { getStatsParSecteur } = require("../controllers/statistique.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const { roleGuard } = require("../middlewares/role.middleware");
 
router.get("/secteurs",authMiddleware,roleGuard(["client"]),getStatsParSecteur);

module.exports = router;
