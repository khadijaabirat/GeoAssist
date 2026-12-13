const {
  loginSchema,
  creerSiteSchema,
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
} = require("../../src/validators/request.validator");
const { valider } = require("../../src/middlewares/validate.middleware");

const OPTIONS = { abortEarly: false, stripUnknown: true };

function premierMessage(resultat) {
  return resultat.error.details[0].message;
}

describe("Schémas Joi de validation des requêtes", () => {
  test("la connexion exige un email et un mot de passe", () => {
    const resultat = loginSchema.validate(
      { email: "", password: "" },
      OPTIONS
    );

    expect(resultat.error).toBeDefined();
    expect(premierMessage(resultat)).toMatch(/Email et mot de passe/i);
  });

  test("la création d'un site valide les coordonnées GeoJSON", () => {
    const valide = creerSiteSchema.validate(
      {
        nom: "Atelier",
        adresse: "10 rue Exemple",
        secteurId: "0123456789abcdef01234567",
        location: { type: "Point", coordinates: [-7.59, 33.58] },
      },
      OPTIONS
    );

    expect(valide.error).toBeUndefined();

    const horsBornes = creerSiteSchema.validate(
      {
        nom: "Atelier",
        adresse: "10 rue Exemple",
        secteurId: "0123456789abcdef01234567",
        location: { type: "Point", coordinates: [200, 33.58] },
      },
      OPTIONS
    );

    expect(horsBornes.error).toBeDefined();
    expect(premierMessage(horsBornes)).toMatch(/longitude/i);
  });

  test("le signalement exige une description non vide", () => {
    const resultat = creerInterventionSchema.validate(
      {
        siteId: "0123456789abcdef01234567",
        titre: "Fuite",
        description: "   ",
      },
      OPTIONS
    );

    expect(resultat.error).toBeDefined();
    expect(premierMessage(resultat)).toMatch(/description/i);
  });

  test("le filtre des interventions refuse un statut inconnu", () => {
    const resultat = interventionsQuerySchema.validate(
      { statut: "statut_inexistant" },
      OPTIONS
    );

    expect(resultat.error).toBeDefined();
    expect(premierMessage(resultat)).toMatch(/statut/i);

    // Un filtre vide reste équivalent à « pas de filtre », comme avant Joi.
    expect(
      interventionsQuerySchema.validate({ statut: "" }, OPTIONS).error
    ).toBeUndefined();
    expect(
      interventionsQuerySchema.validate({ secteur: "" }, OPTIONS).error
    ).toBeUndefined();
  });

  test("le rayon de proximité est converti puis borné", () => {
    const valide = prochesQuerySchema.validate({ rayon: "10" }, OPTIONS);
    expect(valide.error).toBeUndefined();
    expect(valide.value.rayon).toBe(10);

    expect(
      prochesQuerySchema.validate({ rayon: "" }, OPTIONS).error
    ).toBeUndefined();

    const tropGrand = prochesQuerySchema.validate({ rayon: "500" }, OPTIONS);
    expect(tropGrand.error).toBeDefined();
    expect(premierMessage(tropGrand)).toMatch(/rayon/i);
  });

  test("la prise en charge accepte un corps vide ou un rayon valide", () => {
    expect(priseEnChargeSchema.validate({}, OPTIONS).error).toBeUndefined();
    expect(
      priseEnChargeSchema.validate({ rayon: 10 }, OPTIONS).error
    ).toBeUndefined();
    expect(
      priseEnChargeSchema.validate(undefined, OPTIONS).error
    ).toBeUndefined();
    expect(
      priseEnChargeSchema.validate({ rayon: 0 }, OPTIONS).error
    ).toBeDefined();
  });

  test("seuls les statuts en_cours et terminee sont acceptés", () => {
    expect(
      changerStatutSchema.validate({ statut: "en_cours" }, OPTIONS).error
    ).toBeUndefined();
    expect(
      changerStatutSchema.validate({ statut: "terminee_directe" }, OPTIONS)
        .error
    ).toBeDefined();
  });

  test("la note est nettoyée et limitée à 1000 caractères", () => {
    const valide = ajouterNoteSchema.validate(
      { contenu: "  Merci  " },
      OPTIONS
    );
    expect(valide.error).toBeUndefined();
    expect(valide.value.contenu).toBe("Merci");

    expect(
      ajouterNoteSchema.validate({ contenu: "   " }, OPTIONS).error
    ).toBeDefined();
    expect(
      ajouterNoteSchema.validate({ contenu: "a".repeat(1001) }, OPTIONS).error
    ).toBeDefined();
  });

  test("la position du technicien est un point GeoJSON valide", () => {
    expect(
      positionSchema.validate(
        { location: { type: "Point", coordinates: [-7.6, 33.58] } },
        OPTIONS
      ).error
    ).toBeUndefined();

    const invalide = positionSchema.validate(
      { location: { type: "Point", coordinates: [-7.6, 120] } },
      OPTIONS
    );

    expect(invalide.error).toBeDefined();
    expect(premierMessage(invalide)).toMatch(/latitude/i);
  });

  test("la disponibilité doit être un booléen", () => {
    expect(
      disponibiliteSchema.validate({ disponible: false }, OPTIONS).error
    ).toBeUndefined();
    expect(
      disponibiliteSchema.validate({ disponible: "false" }, OPTIONS).error
    ).toBeDefined();
  });

  test("les statistiques exigent deux dates valides", () => {
    const manquantes = statistiquesQuerySchema.validate({}, OPTIONS);
    expect(manquantes.error).toBeDefined();
    expect(premierMessage(manquantes)).toMatch(/dates/i);

    const invalides = statistiquesQuerySchema.validate(
      {
        dateDebut: "pas-une-date",
        dateFin: "2026-12-11",
      },
      OPTIONS
    );
    expect(invalides.error).toBeDefined();
    expect(premierMessage(invalides)).toMatch(/dates/i);
  });

  test("le filtre actif des secteurs accepte les formes prises en charge", () => {
    for (const actif of ["true", "false", "1", "0", "all", "tous", ""]) {
      expect(
        secteursQuerySchema.validate({ actif }, OPTIONS).error
      ).toBeUndefined();
    }

    expect(
      secteursQuerySchema.validate({ actif: "peut-etre" }, OPTIONS).error
    ).toBeDefined();
  });
});

describe("Middleware valider", () => {
  test("transmet une erreur 400 détaillée et laisse passer une requête valide", () => {
    const middleware = valider(ajouterNoteSchema);

    const erreurNext = jest.fn();
    middleware({ body: { contenu: " " } }, {}, erreurNext);

    expect(erreurNext).toHaveBeenCalledTimes(1);
    const erreur = erreurNext.mock.calls[0][0];
    expect(erreur.statusCode).toBe(400);
    expect(erreur.details[0]).toMatchObject({ champ: "contenu" });

    const next = jest.fn();
    const req = { body: { contenu: "  Intervention terminée  " } };
    middleware(req, {}, next);

    expect(next).toHaveBeenCalledWith();
    expect(req.body.contenu).toBe("Intervention terminée");
  });
});
