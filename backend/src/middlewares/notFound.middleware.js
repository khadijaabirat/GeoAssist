const ApiError = require("../utils/ApiError");
 
function notFoundHandler(req, res, next) {
  next(ApiError.notFound(`Route introuvable : ${req.method} ${req.originalUrl}`));
}

module.exports = notFoundHandler;
