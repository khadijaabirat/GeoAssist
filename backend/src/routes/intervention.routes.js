const router = require("express").Router();
const ApiError = require("../utils/ApiError");
 
router.use((req, res, next) => {
  next(new ApiError(501, "Module interventions non implémenté (GEOAS-39 à GEOAS-62)."));
});

module.exports = router;
