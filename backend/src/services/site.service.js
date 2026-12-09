const ApiError = require("../utils/ApiError");
const Site = require("../models/Site");

async function getSitesParClient(clientId) {
  if (!clientId) {
    throw ApiError.badRequest("Identifiant client requis");
  }

  return Site.find({ client: clientId }).sort({ createdAt: -1 });
}

module.exports = { getSitesParClient };
