const ApiError = require("../utils/ApiError");

const OPTIONS_VALIDATION = {
  abortEarly: false,
  convert: true,
  stripUnknown: true,
};

/**
 * Valide une partie de la requête avec un schéma Joi.
 *
 * En cas d'échec, une `ApiError` 400 est transmise au middleware d'erreur
 * avec le détail des champs invalides. En cas de succès, la donnée nettoyée
 * et convertie par Joi remplace la valeur d'origine.
 *
 * @param {import("joi").Schema} schema
 * @param {"body"|"query"|"params"} [source="body"]
 */
function valider(schema, source = "body") {
  return function validerRequete(req, res, next) {
    const { error, value } = schema.validate(req[source], OPTIONS_VALIDATION);

    if (error) {
      const details = error.details.map((detail) => ({
        champ: detail.path.join("."),
        message: detail.message,
      }));

      return next(
        ApiError.badRequest(
          details[0]?.message || "Données invalides",
          details
        )
      );
    }

    req[source] = value;
    return next();
  };
}

module.exports = { valider };
