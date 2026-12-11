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
  return {
    type: {
      type: String,
      enum: ["Point"],
      default: "Point",
      required: true,
    },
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
};
