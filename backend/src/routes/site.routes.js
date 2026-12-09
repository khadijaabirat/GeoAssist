const router = require("express").Router();
const { getSites } = require("../controllers/site.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const { roleGuard } = require("../middlewares/role.middleware");
 
router.get("/",authMiddleware,roleGuard(["client"]),getSites);

module.exports = router;
