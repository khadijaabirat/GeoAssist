const router = require("express").Router();
const ApiError = require("../utils/ApiError");
 
router.use((req, res, next) => {
  next(new ApiError(501, "Module secteurs non implémenté (GEOAS-29)."));
});

module.exports = router;
