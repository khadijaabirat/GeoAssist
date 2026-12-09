/**
 * Middleware d'authentification JWT
 * GEOAS-19 / GEOAS-20 — Vérification du token Bearer et chargement de l'utilisateur
 *
 * Extrait le token JWT du header Authorization (Bearer), le valide,
 * attache l'utilisateur décodé à req.user et renvoie 401 en cas d'échec.
 */
const jwt = require("jsonwebtoken");
const env = require("../config/env");
const ApiError = require("../utils/ApiError");
const User = require("../models/User");

/**
 * Vérifie le JWT et attache l'utilisateur à req.user.
 * Renvoie 401 si le token est absent, invalide ou expiré.
 */
async function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return next(ApiError.unauthorized("Jeton d'authentification manquant"));
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return next(ApiError.unauthorized("Jeton d'authentification manquant"));
    }

    const decoded = jwt.verify(token, env.jwtSecret);

    const user = await User.findById(decoded.userId).select("-password");
    if (!user) {
      return next(ApiError.unauthorized("Utilisateur introuvable"));
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return next(ApiError.unauthorized("Session expirée, veuillez vous reconnecter"));
    }
    if (err.name === "JsonWebTokenError") {
      return next(ApiError.unauthorized("Jeton d'authentification invalide"));
    }
    next(err);
  }
}

module.exports = authMiddleware;
