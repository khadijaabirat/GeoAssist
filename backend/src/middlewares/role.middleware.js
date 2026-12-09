const ApiError = require("../utils/ApiError");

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
 
function verifierProprietaire() {
  return (req, res, next) => {
    if (!req.user) {
      return next(ApiError.unauthorized("Authentification requise"));
    }

    const resourceUserId = req.params.userId || req.body.clientId;

    if (!resourceUserId) {
      return next(ApiError.badRequest("Identifiant de la ressource introuvable"));
    }

     if (req.user.role === "client" && req.user._id.toString() !== resourceUserId) {
      return next(ApiError.forbidden("Accès refusé : vous n'êtes pas le propriétaire de cette ressource"));
    }

    next();
  };
}
 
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
