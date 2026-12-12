const ApiError = require("../utils/ApiError");
const technicienRepository = require("../repositories/technicien.repository");
const { validerGeoJSONPoint } = require("../validators/geo.validator");

async function enregistrerPosition(technicienId, location) {
  validerGeoJSONPoint(location);

  const technicien = await technicienRepository.updatePosition(technicienId, location);
  if (!technicien) {
    throw ApiError.notFound("Technicien introuvable");
  }

  return technicien;
}
 
async function declarerDisponibilite(technicienId, disponible) {
  if (typeof disponible !== "boolean") {
    throw ApiError.badRequest("Le champ disponible doit être un booléen");
  }

  const technicien = await technicienRepository.updateDisponibilite(technicienId, disponible);
  if (!technicien) {
    throw ApiError.notFound("Technicien introuvable");
  }

  return technicien;
}

module.exports = { enregistrerPosition, declarerDisponibilite };
