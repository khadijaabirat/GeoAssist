const router = require("express").Router();
const { login, me } = require("../controllers/auth.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const { valider } = require("../middlewares/validate.middleware");
const { loginSchema } = require("../validators/request.validator");

router.post("/login", valider(loginSchema), login);
router.get("/me", authMiddleware, me);

module.exports = router;
