const router = require("express").Router();
const ApiError = require("../utils/ApiError");
 
router.use((req, res, next) => {
  next(new ApiError(501, "Module statistiques non implémenté (GEOAS-64 à GEOAS-66)."));
});

module.exports = router;
