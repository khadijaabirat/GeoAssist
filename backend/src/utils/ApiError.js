
function badRequest(message = "Requête invalide", details = null) {
  const error = new Error(message);
  error.statusCode = 400;
  error.details = details;
  return error;
}

function unauthorized(message = "Authentification requise") {
  const error = new Error(message);
  error.statusCode = 401;
  return error;
}

function forbidden(message = "Accès refusé") {
  const error = new Error(message);
  error.statusCode = 403;
  return error;
}

function notFound(message = "Ressource introuvable") {
  const error = new Error(message);
  error.statusCode = 404;
  return error;
}

function conflict(message = "Conflit avec l'état actuel de la ressource") {
  const error = new Error(message);
  error.statusCode = 409;
  return error;
}

module.exports = {
  badRequest,
  unauthorized,
  forbidden,
  notFound,
  conflict
};
