const { z } = require("zod");

const ApiError = require("../utils/ApiError");

const LONGITUDE_MIN = -180;
const LONGITUDE_MAX = 180;
const LATITUDE_MIN = -90;
const LATITUDE_MAX = 90;

const MESSAGE_COORDONNEES_GEOJSON =
  "Les coordonnées GeoJSON doivent être [longitude, latitude] avec longitude ∈ [-180, 180] et latitude ∈ [-90, 90]";

const MESSAGE_NOMBRES_FINIS = "Longitude et latitude doivent être des nombres finis";
const MESSAGE_TABLEAU_COORDONNEES =
  "Les coordonnées doivent être un tableau de 2 nombres [longitude, latitude]";

/**
 * Schéma Zod centralisé des coordonnées GeoJSON.
 *
 * Une coordonnée est toujours exprimée dans l'ordre GeoJSON :
 * `[longitude, latitude]`.
 */
const coordonneesSchema = z
  .array(
    z
      .number({
        required_error: MESSAGE_NOMBRES_FINIS,
        invalid_type_error: MESSAGE_NOMBRES_FINIS,
      })
      .finite(MESSAGE_NOMBRES_FINIS),
    {
      required_error: MESSAGE_TABLEAU_COORDONNEES,
      invalid_type_error: MESSAGE_TABLEAU_COORDONNEES,
    }
  )
  .superRefine((coordonnees, ctx) => {
    if (coordonnees.length !== 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: MESSAGE_TABLEAU_COORDONNEES,
      });
      return;
    }

    const [longitude, latitude] = coordonnees;

    if (longitude < LONGITUDE_MIN || longitude > LONGITUDE_MAX) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: [0],
        message: `La longitude doit être comprise entre ${LONGITUDE_MIN} et ${LONGITUDE_MAX}`,
      });
    }

    if (latitude < LATITUDE_MIN || latitude > LATITUDE_MAX) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: [1],
        message: `La latitude doit être comprise entre ${LATITUDE_MIN} et ${LATITUDE_MAX}`,
      });
    }
  });

/**
 * Schéma Zod d'un point GeoJSON (`{ type: "Point", coordinates: [...] }`).
 */
const pointGeoJSONSchema = z.object(
  {
    type: z.literal("Point", {
      errorMap: () => ({
        message: "Le type de localisation doit être 'Point'",
      }),
    }),
    coordinates: coordonneesSchema,
  },
  {
    required_error: "La localisation doit être un objet GeoJSON Point",
    invalid_type_error: "La localisation doit être un objet GeoJSON Point",
  }
);

function estTableauDeuxNombres(coords) {
  return Array.isArray(coords) && coords.length === 2;
}

function sontCoordonneesValides(coords) {
  return coordonneesSchema.safeParse(coords).success;
}

function validerCoordonnees(coords) {
  const resultat = coordonneesSchema.safeParse(coords);

  if (!resultat.success) {
    throw ApiError.badRequest(resultat.error.issues[0].message);
  }

  return true;
}

function validerGeoJSONPoint(value) {
  const resultat = pointGeoJSONSchema.safeParse(value);

  if (!resultat.success) {
    throw ApiError.badRequest(resultat.error.issues[0].message);
  }

  return true;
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
  coordonneesSchema,
  pointGeoJSONSchema,
  estTableauDeuxNombres,
  sontCoordonneesValides,
  validerCoordonnees,
  validerGeoJSONPoint,
  champLocationGeoJSON,
  normaliserChampLocation,
};
