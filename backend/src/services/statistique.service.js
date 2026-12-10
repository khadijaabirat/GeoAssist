const ApiError = require("../utils/ApiError");
const statistiquesRepository = require("../repositories/statistique.repository");

async function getStatsParSecteur(user, queryParams) {
  const { dateDebut, dateFin } = queryParams;

  if (user.role !== "client") {
    throw ApiError.forbidden("Réservé aux clients");
  }

  if (!dateDebut || !dateFin) {
    throw ApiError.badRequest("Les deux dates sont obligatoires");
  }

  const debut = new Date(dateDebut);
  const fin = new Date(dateFin);

  if (
    Number.isNaN(debut.getTime()) ||
    Number.isNaN(fin.getTime())
  ) {
    throw ApiError.badRequest("Dates invalides");
  }

  if (debut > fin) {
    throw ApiError.badRequest(
      "La date de début doit être avant la date de fin"
    );
  }

  return statistiquesRepository.getStatsParSecteur(
    user._id,
    debut,
    fin
  );
}

module.exports = { getStatsParSecteur };