const router = require("express").Router();
const { creerIntervention } = require("../controllers/intervention.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const { roleGuard } = require("../middlewares/role.middleware");
 
router.post("/",authMiddleware,roleGuard(["client"]),creerIntervention);

module.exports = router;
