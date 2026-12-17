const Joi = require("joi");
const ApiError = require("../utils/ApiError");

 const LONGITUDE_MIN = -180;
const LONGITUDE_MAX = 180;
const LATITUDE_MIN = -90;
const LATITUDE_MAX = 90;

 const MESSAGE_COORDONNEES_GEOJSON =
  "Les coordonnées GeoJSON doivent être [longitude, latitude] avec longitude ∈ [-180, 180] et latitude ∈ [-90, 90]";
const MESSAGE_NOMBRES_FINIS = "Longitude et latitude doivent être des nombres finis";
const MESSAGE_TABLEAU_COORDONNEES = "Les coordonnées doivent être un tableau de 2 nombres [longitude, latitude]";
const MESSAGE_TYPE_POINT = "Le type de localisation doit être 'Point'";
const MESSAGE_POINT_OBJET = "La localisation doit être un objet GeoJSON Point";

 const coordonneesSchema = Joi.array()
  .items(
    Joi.number().messages({
      "number.base": MESSAGE_NOMBRES_FINIS,
      "number.infinity": MESSAGE_NOMBRES_FINIS,
    })
  )
  .length(2)
  .required()
  .custom((coordonnees, helpers) => {
    const [longitude, latitude] = coordonnees;
    if (longitude < LONGITUDE_MIN || longitude > LONGITUDE_MAX)
      return helpers.error("coordonnees.longitude");
    if (latitude < LATITUDE_MIN || latitude > LATITUDE_MAX)
      return helpers.error("coordonnees.latitude");
    return coordonnees;
  })
  .messages({
    "array.base": MESSAGE_TABLEAU_COORDONNEES,
    "array.length": MESSAGE_TABLEAU_COORDONNEES,
    "any.required": MESSAGE_TABLEAU_COORDONNEES,
    "coordonnees.longitude": `La longitude doit être comprise entre ${LONGITUDE_MIN} et ${LONGITUDE_MAX}`,
    "coordonnees.latitude": `La latitude doit être comprise entre ${LATITUDE_MIN} et ${LATITUDE_MAX}`,
  });

 const pointGeoJSONSchema = Joi.object({
  type: Joi.string().valid("Point").required().messages({
    "any.required": MESSAGE_TYPE_POINT,
    "any.only": MESSAGE_TYPE_POINT,
    "string.base": MESSAGE_TYPE_POINT,
  }),
  coordinates: coordonneesSchema,
})
  .unknown(true)
  .required()
  .messages({
    "object.base": MESSAGE_POINT_OBJET,
    "any.required": MESSAGE_POINT_OBJET,
  });

 function sontCoordonneesValides(coords) {
  return !coordonneesSchema.validate(coords).error;
}

 function validerCoordonnees(coords) {
  const { error } = coordonneesSchema.validate(coords);
  if (error) throw ApiError.badRequest(error.details[0].message);
  return true;
}

 function validerGeoJSONPoint(value) {
  const { error } = pointGeoJSONSchema.validate(value);
  if (error) throw ApiError.badRequest(error.details[0].message);
  return true;
}

 function champLocationGeoJSON({
  coordonneesRequises = true,
  messageCoordonneesRequises = "Les coordonnées sont requises",
} = {}) {
  const champType = { type: String, enum: ["Point"] };
  if (coordonneesRequises) {
    champType.default = "Point";
    champType.required = true;
  }
  return {
    type: champType,
    coordinates: {
      type: [Number],
      required: coordonneesRequises ? [true, messageCoordonneesRequises] : false,
      validate: {
        validator: sontCoordonneesValides,
        message: MESSAGE_COORDONNEES_GEOJSON,
      },
    },
  };
}

 function normaliserChampLocation(schema, chemin = "location") {
  schema.pre("validate", function (next) {
    const location = this[chemin];
    const coordinates = location && location.coordinates;
    if (!Array.isArray(coordinates) || coordinates.length === 0) {
      this[chemin] = undefined;
      return next();
    }
    if (!location.type) this[chemin].type = "Point";
    next();
  });
}

module.exports = {
  LONGITUDE_MIN,
  LONGITUDE_MAX,
  LATITUDE_MIN,
  LATITUDE_MAX,
  MESSAGE_COORDONNEES_GEOJSON,
  MESSAGE_NOMBRES_FINIS,
  MESSAGE_TABLEAU_COORDONNEES,
  MESSAGE_TYPE_POINT,
  MESSAGE_POINT_OBJET,
  coordonneesSchema,
  pointGeoJSONSchema,
  sontCoordonneesValides,
  validerCoordonnees,
  validerGeoJSONPoint,
  champLocationGeoJSON,
  normaliserChampLocation,
};
