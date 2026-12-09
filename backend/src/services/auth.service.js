/**
 * Service Authentification
 * GEOAS-23 / GEOAS-24 / GEOAS-25 — Règles métier auth
 *
 * Contient la logique métier : recherche utilisateur, vérification mot de passe,
 * génération JWT. Aucun code HTTP ici.
 */
const jwt = require("jsonwebtoken");
const env = require("../config/env");
const ApiError = require("../utils/ApiError");
const User = require("../models/User");

/**
 * Connecte un utilisateur : normalise l'email, vérifie le mot de passe,
 * génère un JWT et retourne le profil sans mot de passe.
 * @param {string} email
 * @param {string} password
 * @returns {Promise<{token: string, user: Object}>}
 */
async function connecterUtilisateur(email, password) {
  if (!email || !password) {
    throw ApiError.badRequest("Email et mot de passe sont requis");
  }

  const emailNormalise = String(email).toLowerCase().trim();

  const user = await User.findOne({ email: emailNormalise }).select("+password");
  if (!user) {
    throw ApiError.unauthorized("Email ou mot de passe incorrect");
  }

  const motDePasseValide = await user.comparePassword(password);
  if (!motDePasseValide) {
    throw ApiError.unauthorized("Email ou mot de passe incorrect");
  }

  const token = jwt.sign({ userId: user._id }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });

  const userProfil = user.toJSON();

  return {
    token,
    user: {
      id: userProfil._id,
      nom: userProfil.nom,
      email: userProfil.email,
      role: userProfil.role,
      disponible: userProfil.disponible,
    },
  };
}

/**
 * Retourne le profil de l'utilisateur connecté (sans mot de passe).
 * @param {Object} user - Utilisateur déjà authentifié (req.user)
 * @returns {Object}
 */
function getProfilUtilisateur(user) {
  const userProfil = user.toJSON();
  return {
    id: userProfil._id,
    nom: userProfil.nom,
    email: userProfil.email,
    role: userProfil.role,
    disponible: userProfil.disponible,
    localisation: userProfil.location,
  };
}

module.exports = { connecterUtilisateur, getProfilUtilisateur };
