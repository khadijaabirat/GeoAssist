const jwt = require("jsonwebtoken");
const env = require("../config/env");
const ApiError = require("../utils/ApiError");
const User = require("../models/User");
 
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
    next(err);
  }
}

module.exports = authMiddleware;
