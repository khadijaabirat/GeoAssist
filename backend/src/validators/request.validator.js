const Joi = require("joi");

const { pointGeoJSONSchema } = require("./geo.validator");

const IDENTIFIANT_MONGO = /^[a-f\d]{24}$/i;

const MESSAGE_CORPS_JSON = "Le corps de la requête doit être un objet JSON";

function corps(shape) {
  return Joi.object(shape).required().messages({
    "object.base": MESSAGE_CORPS_JSON,
    "any.required": "Le corps de la requête est requis",
  });
}

/**
 * Chaîne de texte obligatoire, nettoyée et bornée.
 *
 * @param {string} label Libellé utilisé dans les messages d'erreur.
 * @param {number} max Longueur maximale autorisée.
 * @param {{ feminin?: boolean }} [options]
 */
function texteRequis(label, max, { feminin = false } = {}) {
  const messageRequis = `${label} est ${feminin ? "requise" : "requis"}`;

  return Joi.string()
    .trim()
    .min(1)
    .max(max)
    .required()
    .messages({
      "any.required": messageRequis,
      "string.empty": messageRequis,
      "string.base": `${label} doit être une chaîne de caractères`,
      "string.min": messageRequis,
      "string.max": `${label} ne peut pas dépasser ${max} caractères`,
    });
}

function identifiantMongo(label) {
  return Joi.string()
    .trim()
    .pattern(IDENTIFIANT_MONGO)
    .required()
    .messages({
      "any.required": `${label} est requis`,
      "string.empty": `${label} est requis`,
      "string.base": `${label} doit être une chaîne de caractères`,
      "string.pattern.base": `${label} est invalide`,
    });
}

const rayonSchema = Joi.number()
  .min(0.1)
  .max(50)
  .empty("")
  .optional()
  .messages({
    "number.base": "Le rayon doit être un nombre",
    "number.infinity": "Le rayon doit être un nombre",
    "number.min": "Le rayon doit être compris entre 0,1 et 50 km",
    "number.max": "Le rayon doit être compris entre 0,1 et 50 km",
  });

const dateSchema = Joi.string()
  .trim()
  .required()
  .custom((valeur, helpers) =>
    Number.isNaN(new Date(valeur).getTime())
      ? helpers.error("date.invalide")
      : valeur
  )
  .messages({
    "any.required": "Les deux dates sont obligatoires",
    "string.empty": "Les deux dates sont obligatoires",
    "string.base": "Dates invalides",
    "date.invalide": "Dates invalides",
  });

const loginSchema = corps({
  email: Joi.string()
    .trim()
    .min(1)
    .required()
    .messages({
      "any.required": "Email et mot de passe sont requis",
      "string.empty": "Email et mot de passe sont requis",
      "string.base": "Email et mot de passe sont requis",
      "string.min": "Email et mot de passe sont requis",
    }),
  password: Joi.string()
    .min(1)
    .required()
    .messages({
      "any.required": "Email et mot de passe sont requis",
      "string.empty": "Email et mot de passe sont requis",
      "string.base": "Email et mot de passe sont requis",
      "string.min": "Email et mot de passe sont requis",
    }),
});

const creerSiteSchema = corps({
  nom: texteRequis("Le nom du site", 150),
  adresse: texteRequis("L'adresse", 255, { feminin: true }),
  secteurId: identifiantMongo("L'identifiant du secteur"),
  location: pointGeoJSONSchema,
});

const modifierSiteSchema = corps({
  nom: texteRequis("Le nom du site", 150).optional(),
  adresse: texteRequis("L'adresse", 255, { feminin: true }).optional(),
});

const creerInterventionSchema = corps({
  siteId: identifiantMongo("L'identifiant du site"),
  titre: texteRequis("Le titre", 200),
  description: texteRequis("La description", 2000, { feminin: true }),
});

const interventionsQuerySchema = Joi.object({
  statut: Joi.string()
    .valid("a_prendre_en_charge", "affectee", "en_cours", "terminee")
    .empty("")
    .optional()
    .messages({
      "any.only": "Statut de filtre invalide",
      "string.base": "Statut de filtre invalide",
    }),
  secteur: identifiantMongo("L'identifiant du secteur")
    .empty("")
    .optional(),
});

const prochesQuerySchema = Joi.object({
  rayon: rayonSchema,
});

const priseEnChargeSchema = Joi.object({
  rayon: rayonSchema,
})
  .default({})
  .messages({
    "object.base": MESSAGE_CORPS_JSON,
  });

const changerStatutSchema = corps({
  statut: Joi.string()
    .valid("en_cours", "terminee")
    .required()
    .messages({
      "any.required": "Statut non autorisé (en_cours ou terminee)",
      "any.only": "Statut non autorisé (en_cours ou terminee)",
      "string.base": "Statut non autorisé (en_cours ou terminee)",
    }),
});

const ajouterNoteSchema = corps({
  contenu: texteRequis("Le contenu de la note", 1000),
});

const positionSchema = corps({
  location: pointGeoJSONSchema,
});

const disponibiliteSchema = corps({
  disponible: Joi.boolean()
    .strict()
    .required()
    .messages({
      "any.required": "Le champ disponible est requis",
      "boolean.base": "Le champ disponible doit être un booléen",
    }),
});

const statistiquesQuerySchema = Joi.object({
  dateDebut: dateSchema,
  dateFin: dateSchema,
});

const secteursQuerySchema = Joi.object({
  actif: Joi.string()
    .valid("true", "false", "1", "0", "all", "tous")
    .empty("")
    .optional()
    .messages({
      "any.only": "Le filtre actif doit être un booléen",
      "string.base": "Le filtre actif doit être un booléen",
    }),
});

module.exports = {
  loginSchema,
  creerSiteSchema,
  modifierSiteSchema,
  creerInterventionSchema,
  interventionsQuerySchema,
  prochesQuerySchema,
  priseEnChargeSchema,
  changerStatutSchema,
  ajouterNoteSchema,
  positionSchema,
  disponibiliteSchema,
  statistiquesQuerySchema,
  secteursQuerySchema,
};
