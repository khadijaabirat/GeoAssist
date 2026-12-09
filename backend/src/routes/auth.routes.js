/**
 * Routes d'authentification
 * GEOAS-23 / GEOAS-24 / GEOAS-25 / GEOAS-26 — US01 Connexion & déconnexion
 */
const router = require("express").Router();
const { login, me } = require("../controllers/auth.controller");
const authMiddleware = require("../middlewares/auth.middleware");

/**
 * POST /api/auth/login — Connexion (public)
 * Normalise l'email, vérifie le mot de passe (bcrypt), génère un JWT.
 */
router.post("/login", login);

/**
 * GET /api/auth/me — Profil utilisateur connecté (authentifié)
 * Retourne l'identité, le rôle et le profil courant sans le mot de passe.
 */
router.get("/me", authMiddleware, me);

module.exports = router;
