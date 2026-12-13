const ApiError = require("../utils/ApiError");

function formaterDetails(error) {
  return error.issues.map((issue) => ({
    champ: issue.path.join("."),
    message: issue.message,
  }));
}

/**
 * Valide une partie de la requête avec un schéma Zod.
 *
 * En cas d'échec, une `ApiError` 400 est transmise au middleware d'erreur
 * avec le détail des champs invalides. En cas de succès, la donnée nettoyée
 * et transformée par Zod remplace la valeur d'origine.
 *
 * @param {import("zod").ZodTypeAny} schema
 * @param {"body"|"query"|"params"} [source="body"]
 */
function valider(schema, source = "body") {
  return function validerRequete(req, res, next) {
    const resultat = schema.safeParse(req[source]);

    if (!resultat.success) {
      const details = formaterDetails(resultat.error);
      return next(
        ApiError.badRequest(
          details[0]?.message || "Données invalides",
          details
        )
      );
    }

    req[source] = resultat.data;
    return next();
  };
}

module.exports = { valider };
