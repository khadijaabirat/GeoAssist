const ApiError = require("../utils/ApiError");
const secteurRepository = require("../repositories/secteur.repository");

function normaliserFiltreActif(valeur) {
  if (valeur === undefined || valeur === null || valeur === "") {
    // US02 : le formulaire de création ne propose que les secteurs actifs.
    return true;
  }

  if (valeur === "all" || valeur === "tous") {
    return undefined;
  }

  if (valeur === true || valeur === "true" || valeur === "1") {
    return true;
  }

  if (valeur === false || valeur === "false" || valeur === "0") {
    return false;
  }

  throw ApiError.badRequest("Le filtre actif doit être un booléen");
}

async function getSecteurs(queryParams = {}) {
  const actif = normaliserFiltreActif(queryParams.actif);
  return secteurRepository.findAll({ actif });
}

module.exports = { getSecteurs };
