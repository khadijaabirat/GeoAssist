const ApiError = require("../utils/ApiError");

/**
 * Capture toutes les routes non déclarées et délègue au gestionnaire d'erreurs.
 */
function notFoundHandler(req, res, next) {
  next(ApiError.notFound(`Route introuvable : ${req.method} ${req.originalUrl}`));
}

module.exports = notFoundHandler;
