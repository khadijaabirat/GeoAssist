const router = require("express").Router();
const { creerIntervention, getInterventions, getInterventionById ,getInterventionsProches} = require("../controllers/intervention.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const { roleGuard } = require("../middlewares/role.middleware");

router.post("/",authMiddleware,roleGuard(["client"]),creerIntervention);
router.get("/proches",authMiddleware,roleGuard(["technicien"]),getInterventionsProches);
router.get("/",authMiddleware,roleGuard(["client", "technicien"]),getInterventions);

router.get("/:id",authMiddleware,roleGuard(["client", "technicien"]),getInterventionById);

module.exports = router;
