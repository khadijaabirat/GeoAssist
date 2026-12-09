/**
 * Contrôleur Authentification
 * GEOAS-23 / GEOAS-24 / GEOAS-25 — Couche HTTP (req/res)
 *
 * Délègue la logique métier au service authService.
 */
const authService = require("../services/auth.service");

/**
 * POST /api/auth/login — Connexion utilisateur (public)
 */
async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const result = await authService.connecterUtilisateur(email, password);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/auth/me — Profil utilisateur connecté (authentifié)
 * req.user est renseigné par authMiddleware.
 */
function me(req, res) {
  const profil = authService.getProfilUtilisateur(req.user);
  res.json(profil);
}

module.exports = { login, me };
