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

module.exports = { roleGuard };
