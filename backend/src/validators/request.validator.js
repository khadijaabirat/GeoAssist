const { z } = require("zod");

const { pointGeoJSONSchema } = require("./geo.validator");

const IDENTIFIANT_MONGO = /^[a-f\d]{24}$/i;

const MESSAGE_CORPS_JSON =
  "Le corps de la requête doit être un objet JSON";

function corps(shape) {
  return z.object(shape, {
    required_error: "Le corps de la requête est requis",
    invalid_type_error: MESSAGE_CORPS_JSON,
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

  return z
    .string({
      required_error: messageRequis,
      invalid_type_error: `${label} doit être une chaîne de caractères`,
    })
    .trim()
    .min(1, messageRequis)
    .max(max, `${label} ne peut pas dépasser ${max} caractères`);
}

function identifiantMongo(label) {
  return z
    .string({
      required_error: `${label} est requis`,
      invalid_type_error: `${label} doit être une chaîne de caractères`,
    })
    .trim()
    .regex(IDENTIFIANT_MONGO, `${label} est invalide`);
}

function videEnUndefined(valeur) {
  return valeur === "" || valeur === null ? undefined : valeur;
}

const rayonSchema = z.preprocess(
  videEnUndefined,
  z.coerce
    .number({
      required_error: "Le rayon est requis",
      invalid_type_error: "Le rayon doit être un nombre",
    })
    .finite("Le rayon doit être un nombre")
    .min(0.1, "Le rayon doit être compris entre 0,1 et 50 km")
    .max(50, "Le rayon doit être compris entre 0,1 et 50 km")
    .optional()
);

const dateSchema = z
  .string({
    required_error: "Les deux dates sont obligatoires",
    invalid_type_error: "Dates invalides",
  })
  .trim()
  .min(1, "Les deux dates sont obligatoires")
  .refine(
    (valeur) => !Number.isNaN(new Date(valeur).getTime()),
    "Dates invalides"
  );

const loginSchema = corps({
  email: z
    .string({
      required_error: "Email et mot de passe sont requis",
      invalid_type_error: "Email et mot de passe sont requis",
    })
    .trim()
    .min(1, "Email et mot de passe sont requis"),
  password: z
    .string({
      required_error: "Email et mot de passe sont requis",
      invalid_type_error: "Email et mot de passe sont requis",
    })
    .min(1, "Email et mot de passe sont requis"),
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

const interventionsQuerySchema = z.object({
  statut: z.preprocess(
    videEnUndefined,
    z
      .enum(["a_prendre_en_charge", "affectee", "en_cours", "terminee"], {
        errorMap: () => ({ message: "Statut de filtre invalide" }),
      })
      .optional()
  ),
  secteur: z.preprocess(
    videEnUndefined,
    identifiantMongo("L'identifiant du secteur").optional()
  ),
});

const prochesQuerySchema = z.object({
  rayon: rayonSchema,
});

const priseEnChargeSchema = corps({
  rayon: rayonSchema,
}).default({});

const changerStatutSchema = corps({
  statut: z.enum(["en_cours", "terminee"], {
    errorMap: () => ({
      message: "Statut non autorisé (en_cours ou terminee)",
    }),
  }),
});

const ajouterNoteSchema = corps({
  contenu: texteRequis("Le contenu de la note", 1000),
});

const positionSchema = corps({
  location: pointGeoJSONSchema,
});

const disponibiliteSchema = corps({
  disponible: z.boolean({
    required_error: "Le champ disponible est requis",
    invalid_type_error: "Le champ disponible doit être un booléen",
  }),
});

const statistiquesQuerySchema = z.object({
  dateDebut: dateSchema,
  dateFin: dateSchema,
});

const secteursQuerySchema = z.object({
  actif: z
    .string({
      invalid_type_error: "Le filtre actif doit être un booléen",
    })
    .optional()
    .refine(
      (valeur) =>
        valeur === undefined ||
        ["", "true", "false", "1", "0", "all", "tous"].includes(valeur),
      "Le filtre actif doit être un booléen"
    ),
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
