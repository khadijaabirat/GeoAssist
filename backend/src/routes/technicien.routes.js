const router = require("express").Router();
const ApiError = require("../utils/ApiError");
 
router.use((req, res, next) => {
  next(new ApiError(501, "Module techniciens non implémenté (GEOAS-45 / GEOAS-46)."));
});

module.exports = router;
