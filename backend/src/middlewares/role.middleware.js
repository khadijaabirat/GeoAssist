/**
 * Middleware d'autorisation par rôle et appartenance
 * GEOAS-19 / GEOAS-21 — Contrôle d'accès selon le rôle et l'identité
 *
 * - Restreint l'accès aux rôles autorisés (client / technicien) -> 403 sinon
 * - Vérifie que l'utilisateur est le propriétaire de la ressource (client)
 *   ou le technicien affecté (technicien) -> 403 sinon
 */
const ApiError = require("../utils/ApiError");

/**
 * Crée un middleware vérifiant que l'utilisateur a l'un des rôles autorisés.
 * @param {string[]} rolesAllowed - Tableau des rôles autorisés (ex: ["client", "technicien"])
 */
function roleGuard(rolesAllowed) {
  return (req, res, next) => {
    if (!req.user) {
      return next(ApiError.unauthorized("Authentification requise"));
    }

    if (!rolesAllowed.includes(req.user.role)) {
      return next(ApiError.forbidden("Accès refusé : rôle non autorisé"));
    }

    next();
  };
}

/**
 * Vérifie que l'utilisateur est le propriétaire de la ressource.
 * Le champ userId est attendu dans req.params (ex: req.params.userId)
 * ou dans req.body (ex: req.body.clientId).
 */
function verifierProprietaire() {
  return (req, res, next) => {
    if (!req.user) {
      return next(ApiError.unauthorized("Authentification requise"));
    }

    const resourceUserId = req.params.userId || req.body.clientId;

    if (!resourceUserId) {
      return next(ApiError.badRequest("Identifiant de la ressource introuvable"));
    }

    // Le client ne peut accéder qu'à ses propres ressources
    if (req.user.role === "client" && req.user._id.toString() !== resourceUserId) {
      return next(ApiError.forbidden("Accès refusé : vous n'êtes pas le propriétaire de cette ressource"));
    }

    next();
  };
}

/**
 * Vérifie que l'utilisateur est le technicien affecté à la ressource.
 * Le champ technicienId est attendu dans req.params ou req.body.
 */
function verifierTechnicienAffecte() {
  return (req, res, next) => {
    if (!req.user) {
      return next(ApiError.unauthorized("Authentification requise"));
    }

    const resourceTechnicienId = req.params.technicienId || req.body.technicienId;

    if (!resourceTechnicienId) {
      return next(ApiError.badRequest("Identifiant du technicien introuvable"));
    }

    if (req.user.role !== "technicien") {
      return next(ApiError.forbidden("Accès réservé aux techniciens"));
    }

    if (req.user._id.toString() !== resourceTechnicienId) {
      return next(ApiError.forbidden("Accès refusé : vous n'êtes pas le technicien affecté"));
    }

    next();
  };
}

module.exports = { roleGuard, verifierProprietaire, verifierTechnicienAffecte };
