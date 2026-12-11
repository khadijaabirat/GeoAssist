const router = require("express").Router();
const { enregistrerPosition, declarerDisponibilite } = require("../controllers/technicien.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const { roleGuard } = require("../middlewares/role.middleware");
 
router.patch("/me/position",authMiddleware,roleGuard(["technicien"]),enregistrerPosition);
router.patch("/me/disponibilite",authMiddleware,roleGuard(["technicien"]),declarerDisponibilite);

module.exports = router;
