const mongoose = require("mongoose");

jest.mock("../../src/repositories/intervention.repository");
jest.mock("../../src/repositories/site.repository");
jest.mock("../../src/repositories/secteur.repository");
jest.mock("../../src/repositories/technicien.repository");

const interventionRepository = require("../../src/repositories/intervention.repository");
const technicienRepository = require("../../src/repositories/technicien.repository");
const interventionService = require("../../src/services/intervention.service");

function creerTechnicien(overrides = {}) {
  return {
    _id: new mongoose.Types.ObjectId(),
    role: "technicien",
    disponible: true,
    location: { type: "Point", coordinates: [-7.5898, 33.5731] },
    ...overrides,
  };
}

beforeEach(() => {
  jest.resetAllMocks();
});

describe("Service intervention — prise en charge", () => {
  test("une prise en charge valide affecte le technicien et prépare l'historique", async () => {
    const technicien = creerTechnicien();
    const interventionId = new mongoose.Types.ObjectId();

    technicienRepository.acquerirVerrouMission.mockResolvedValue(technicien);
    interventionRepository.hasActiveMission.mockResolvedValue(null);
    interventionRepository.findProches.mockResolvedValue([
      { _id: interventionId, statut: "a_prendre_en_charge" },
    ]);
    interventionRepository.prendreEnCharge.mockResolvedValue({
      _id: interventionId,
      statut: "affectee",
      technicien: technicien._id,
      historique: [{ statut: "affectee", auteur: technicien._id }],
    });

    const resultat = await interventionService.prendreEnCharge(
      technicien,
      interventionId.toString(),
      10
    );

    expect(interventionRepository.prendreEnCharge).toHaveBeenCalledWith(
      interventionId.toString(),
      technicien._id
    );
    expect(resultat.statut).toBe("affectee");
    expect(resultat.technicien.toString()).toBe(technicien._id.toString());
    expect(resultat.historique).toHaveLength(1);
    expect(technicienRepository.libererVerrouMission).not.toHaveBeenCalled();
  });

  test.each([
    ["indisponible", { disponible: false }, 403],
    [
      "sans position enregistrée",
      { location: { type: "Point", coordinates: [] } },
      400,
    ],
  ])(
    "un technicien %s ne peut pas prendre une intervention",
    async (_label, overrides, statusCode) => {
      const technicien = creerTechnicien(overrides);
      const interventionId = new mongoose.Types.ObjectId();

      await expect(
        interventionService.prendreEnCharge(
          technicien,
          interventionId.toString(),
          10
        )
      ).rejects.toMatchObject({ statusCode });

      expect(interventionRepository.prendreEnCharge).not.toHaveBeenCalled();
    }
  );

  test("un technicien déjà occupé ne peut pas prendre une nouvelle intervention", async () => {
    const technicien = creerTechnicien();
    const interventionId = new mongoose.Types.ObjectId();

    technicienRepository.acquerirVerrouMission.mockResolvedValue(technicien);
    interventionRepository.hasActiveMission.mockResolvedValue({ _id: "mission" });

    await expect(
      interventionService.prendreEnCharge(
        technicien,
        interventionId.toString(),
        10
      )
    ).rejects.toMatchObject({ statusCode: 409 });

    expect(interventionRepository.prendreEnCharge).not.toHaveBeenCalled();
    expect(technicienRepository.libererVerrouMission).toHaveBeenCalledWith(
      technicien._id
    );
  });

  test("une intervention absente des interventions proches ne peut pas être prise en charge", async () => {
    const technicien = creerTechnicien();
    const interventionId = new mongoose.Types.ObjectId();

    technicienRepository.acquerirVerrouMission.mockResolvedValue(technicien);
    interventionRepository.hasActiveMission.mockResolvedValue(null);
     interventionRepository.findProches.mockResolvedValue([
      { _id: new mongoose.Types.ObjectId() },
    ]);

    await expect(
      interventionService.prendreEnCharge(
        technicien,
        interventionId.toString(),
        10
      )
    ).rejects.toMatchObject({ statusCode: 409 });

    expect(interventionRepository.prendreEnCharge).not.toHaveBeenCalled();
    expect(technicienRepository.libererVerrouMission).toHaveBeenCalledWith(
      technicien._id
    );
  });
});

describe("Service intervention — clôture", () => {
  test("le technicien affecté ne peut pas clôturer une intervention encore affectée", async () => {
    const technicien = creerTechnicien();
    const interventionId = new mongoose.Types.ObjectId();

    interventionRepository.findByIdRaw.mockResolvedValue({
      _id: interventionId,
      statut: "affectee",
      technicien: technicien._id,
    });

    await expect(
      interventionService.changerStatut(
        technicien,
        interventionId.toString(),
        "terminee"
      )
    ).rejects.toMatchObject({ statusCode: 409 });

    expect(interventionRepository.changerStatut).not.toHaveBeenCalled();
  });
});
