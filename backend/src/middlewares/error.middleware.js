const env = require("../config/env");

/**
 * Gestionnaire centralisé des erreurs.
 * Normalise les erreurs Mongoose, JWT et métier en réponses JSON cohérentes.
 */
function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Erreur interne du serveur";
  let details = err.details || null;

  if (err.name === "ValidationError") {
    statusCode = 400;
    message = "Données invalides";
    details = Object.values(err.errors).map((item) => item.message);
  } else if (err.name === "CastError") {
    statusCode = 400;
    message = `Identifiant invalide : ${err.path}`;
  } else if (err.code === 11000) {
    statusCode = 409;
    message = "Conflit : cette valeur est déjà utilisée";
    details = err.keyValue || null;
  } else if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Jeton d'authentification invalide";
  } else if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Session expirée, veuillez vous reconnecter";
  }

  if (statusCode >= 500) {
    console.error("[api] Erreur non gérée :", err);
  }

  const payload = {
    error: {
      message,
      ...(details ? { details } : {}),
    },
  };

  if (env.nodeEnv === "development" && statusCode >= 500) {
    payload.stack = err.stack;
  }

  res.status(statusCode).json(payload);
}

module.exports = errorHandler;
