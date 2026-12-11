const ApiError = require("../utils/ApiError");
const statistiquesRepository = require("../repositories/statistique.repository");

function parserDate(valeur, { finDeJournee = false } = {}) {
  const date = new Date(valeur);

  if (Number.isNaN(date.getTime())) {
    throw ApiError.badRequest("Dates invalides");
  }

  const brut = String(valeur);
  const contientHeure = brut.includes("T") || brut.includes(":");

  if (finDeJournee && !contientHeure) {
    date.setHours(23, 59, 59, 999);
  }

  return date;
}

async function getStatsParSecteur(user, queryParams = {}) {
  const { dateDebut, dateFin } = queryParams;

  if (user.role !== "client") {
    throw ApiError.forbidden("Réservé aux clients");
  }

  if (!dateDebut || !dateFin) {
    throw ApiError.badRequest("Les deux dates sont obligatoires");
  }

  const debut = parserDate(dateDebut);
  const fin = parserDate(dateFin, { finDeJournee: true });

  if (debut > fin) {
    throw ApiError.badRequest(
      "La date de début doit être avant la date de fin"
    );
  }

  return statistiquesRepository.getStatsParSecteur(user._id, debut, fin);
}

module.exports = { getStatsParSecteur };
