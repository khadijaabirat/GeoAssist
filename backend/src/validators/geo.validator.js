
const ApiError = require("../utils/ApiError");
 
function validerGeoJSONPoint(value) {
  if (!value || typeof value !== "object") {
    throw ApiError.badRequest("La localisation doit être un objet GeoJSON Point");
  }

  if (value.type !== "Point") {
    throw ApiError.badRequest("Le type de localisation doit être 'Point'");
  }

  if (!Array.isArray(value.coordinates) || value.coordinates.length !== 2) {
    throw ApiError.badRequest(
      "Les coordonnées doivent être un tableau de 2 nombres [longitude, latitude]"
    );
  }

  const [longitude, latitude] = value.coordinates;

  if (typeof longitude !== "number" || typeof latitude !== "number") {
    throw ApiError.badRequest("Longitude et latitude doivent être des nombres");
  }

  if (longitude < -180 || longitude > 180) {
    throw ApiError.badRequest("La longitude doit être comprise entre -180 et 180");
  }

  if (latitude < -90 || latitude > 90) {
    throw ApiError.badRequest("La latitude doit être comprise entre -90 et 90");
  }

  return true;
}
 
function validerCoordonnees(coords) {
  if (!Array.isArray(coords) || coords.length !== 2) {
    throw ApiError.badRequest(
      "Les coordonnées doivent être un tableau de 2 nombres [longitude, latitude]"
    );
  }

  const [longitude, latitude] = coords;

  if (typeof longitude !== "number" || typeof latitude !== "number") {
    throw ApiError.badRequest("Longitude et latitude doivent être des nombres");
  }

  if (longitude < -180 || longitude > 180) {
    throw ApiError.badRequest("La longitude doit être comprise entre -180 et 180");
  }

  if (latitude < -90 || latitude > 90) {
    throw ApiError.badRequest("La latitude doit être comprise entre -90 et 90");
  }

  return true;
}

module.exports = { validerGeoJSONPoint, validerCoordonnees };
