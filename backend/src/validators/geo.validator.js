const ApiError = require("../utils/ApiError");

const LONGITUDE_MIN = -180;
const LONGITUDE_MAX = 180;
const LATITUDE_MIN = -90;
const LATITUDE_MAX = 90;

const MESSAGE_COORDONNEES_GEOJSON =
  "Les coordonnées GeoJSON doivent être [longitude, latitude] avec longitude ∈ [-180, 180] et latitude ∈ [-90, 90]";
 
function estTableauDeuxNombres(coords) {
  return Array.isArray(coords) && coords.length === 2;
}

 
function sontCoordonneesValides(coords) {
  if (!estTableauDeuxNombres(coords)) {
    return false;
  }

  const [longitude, latitude] = coords;

  return (
    Number.isFinite(longitude) &&
    Number.isFinite(latitude) &&
    longitude >= LONGITUDE_MIN &&
    longitude <= LONGITUDE_MAX &&
    latitude >= LATITUDE_MIN &&
    latitude <= LATITUDE_MAX
  );
}
 
function validerCoordonnees(coords) {
  if (!estTableauDeuxNombres(coords)) {
    throw ApiError.badRequest(
      "Les coordonnées doivent être un tableau de 2 nombres [longitude, latitude]"
    );
  }

  const [longitude, latitude] = coords;

  if (!Number.isFinite(longitude) || !Number.isFinite(latitude)) {
    throw ApiError.badRequest(
      "Longitude et latitude doivent être des nombres finis"
    );
  }

  if (longitude < LONGITUDE_MIN || longitude > LONGITUDE_MAX) {
    throw ApiError.badRequest(
      `La longitude doit être comprise entre ${LONGITUDE_MIN} et ${LONGITUDE_MAX}`
    );
  }

  if (latitude < LATITUDE_MIN || latitude > LATITUDE_MAX) {
    throw ApiError.badRequest(
      `La latitude doit être comprise entre ${LATITUDE_MIN} et ${LATITUDE_MAX}`
    );
  }

  return true;
}

 
function validerGeoJSONPoint(value) {
  if (!value || typeof value !== "object") {
    throw ApiError.badRequest(
      "La localisation doit être un objet GeoJSON Point"
    );
  }

  if (value.type !== "Point") {
    throw ApiError.badRequest("Le type de localisation doit être 'Point'");
  }

  if (!Array.isArray(value.coordinates)) {
    throw ApiError.badRequest(
      "Les coordonnées doivent être un tableau de 2 nombres [longitude, latitude]"
    );
  }

  return validerCoordonnees(value.coordinates);
}
 
function champLocationGeoJSON({
  coordonneesRequises = true,
  messageCoordonneesRequises = "Les coordonnées sont requises",
} = {}) {
  const champType = {
    type: String,
    enum: ["Point"],
  };

  if (coordonneesRequises) {
    champType.default = "Point";
    champType.required = true;
  }

  return {
    type: champType,
    coordinates: {
      type: [Number],
      required: coordonneesRequises
        ? [true, messageCoordonneesRequises]
        : false,
      validate: {
        validator: sontCoordonneesValides,
        message: MESSAGE_COORDONNEES_GEOJSON,
      },
    },
  };
}

/**
 * Normalise le champ `location` d'un schéma avant validation :
 *
 * - `type: "Point"` est renseigné automatiquement dès que des coordonnées
 *   sont présentes ;
 * - le champ est entièrement supprimé lorsqu'aucune coordonnée n'est fournie.
 *
 * Sans cette suppression, Mongoose enregistrerait `location: { type: "Point" }`
 * ou `location: { coordinates: [] }`, ce que l'index 2dsphere refuse
 * ("Point must be an array or object, instead got type missing").
 *
 * @param {import("mongoose").Schema} schema
 * @param {string} [chemin="location"]
 */
function normaliserChampLocation(schema, chemin = "location") {
  schema.pre("validate", function (next) {
    const location = this[chemin];
    const coordinates = location && location.coordinates;

    if (!Array.isArray(coordinates) || coordinates.length === 0) {
      this[chemin] = undefined;
      return next();
    }

    if (!location.type) {
      this[chemin].type = "Point";
    }

    next();
  });
}

module.exports = {
  LONGITUDE_MIN,
  LONGITUDE_MAX,
  LATITUDE_MIN,
  LATITUDE_MAX,
  MESSAGE_COORDONNEES_GEOJSON,
  estTableauDeuxNombres,
  sontCoordonneesValides,
  validerCoordonnees,
  validerGeoJSONPoint,
  champLocationGeoJSON,
  normaliserChampLocation,
};
