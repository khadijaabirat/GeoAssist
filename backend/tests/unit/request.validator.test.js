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

function premierMessage(resultat) {
  return resultat.error.issues[0].message;
}

describe("Schémas Zod de validation des requêtes", () => {
  test("la connexion exige un email et un mot de passe", () => {
    const resultat = loginSchema.safeParse({ email: "", password: "" });

    expect(resultat.success).toBe(false);
    expect(premierMessage(resultat)).toMatch(/Email et mot de passe/i);
  });

  test("la création d'un site valide les coordonnées GeoJSON", () => {
    const valide = creerSiteSchema.safeParse({
      nom: "Atelier",
      adresse: "10 rue Exemple",
      secteurId: "0123456789abcdef01234567",
      location: { type: "Point", coordinates: [-7.59, 33.58] },
    });

    expect(valide.success).toBe(true);

    const horsBornes = creerSiteSchema.safeParse({
      nom: "Atelier",
      adresse: "10 rue Exemple",
      secteurId: "0123456789abcdef01234567",
      location: { type: "Point", coordinates: [200, 33.58] },
    });

    expect(horsBornes.success).toBe(false);
    expect(premierMessage(horsBornes)).toMatch(/longitude/i);
  });

  test("le signalement exige une description non vide", () => {
    const resultat = creerInterventionSchema.safeParse({
      siteId: "0123456789abcdef01234567",
      titre: "Fuite",
      description: "   ",
    });

    expect(resultat.success).toBe(false);
    expect(premierMessage(resultat)).toMatch(/description/i);
  });

  test("le filtre des interventions refuse un statut inconnu", () => {
    const resultat = interventionsQuerySchema.safeParse({
      statut: "statut_inexistant",
    });

    expect(resultat.success).toBe(false);
    expect(premierMessage(resultat)).toMatch(/statut/i);

    // Un filtre vide reste équivalent à « pas de filtre », comme avant Zod.
    expect(interventionsQuerySchema.safeParse({ statut: "" }).success).toBe(true);
    expect(interventionsQuerySchema.safeParse({ secteur: "" }).success).toBe(
      true
    );
  });

  test("le rayon de proximité est converti puis borné", () => {
    const valide = prochesQuerySchema.safeParse({ rayon: "10" });
    expect(valide.success).toBe(true);
    expect(valide.data.rayon).toBe(10);

    expect(prochesQuerySchema.safeParse({ rayon: "" }).success).toBe(true);

    const tropGrand = prochesQuerySchema.safeParse({ rayon: "500" });
    expect(tropGrand.success).toBe(false);
    expect(premierMessage(tropGrand)).toMatch(/rayon/i);
  });

  test("la prise en charge accepte un corps vide ou un rayon valide", () => {
    expect(priseEnChargeSchema.safeParse({}).success).toBe(true);
    expect(priseEnChargeSchema.safeParse({ rayon: 10 }).success).toBe(true);
    expect(priseEnChargeSchema.safeParse({ rayon: 0 }).success).toBe(false);
  });

  test("seuls les statuts en_cours et terminee sont acceptés", () => {
    expect(changerStatutSchema.safeParse({ statut: "en_cours" }).success).toBe(
      true
    );
    expect(
      changerStatutSchema.safeParse({ statut: "terminee_directe" }).success
    ).toBe(false);
  });

  test("la note est nettoyée et limitée à 1000 caractères", () => {
    const valide = ajouterNoteSchema.safeParse({ contenu: "  Merci  " });
    expect(valide.success).toBe(true);
    expect(valide.data.contenu).toBe("Merci");

    expect(ajouterNoteSchema.safeParse({ contenu: "   " }).success).toBe(false);
    expect(
      ajouterNoteSchema.safeParse({ contenu: "a".repeat(1001) }).success
    ).toBe(false);
  });

  test("la position du technicien est un point GeoJSON valide", () => {
    expect(
      positionSchema.safeParse({
        location: { type: "Point", coordinates: [-7.6, 33.58] },
      }).success
    ).toBe(true);

    const invalide = positionSchema.safeParse({
      location: { type: "Point", coordinates: [-7.6, 120] },
    });

    expect(invalide.success).toBe(false);
    expect(premierMessage(invalide)).toMatch(/latitude/i);
  });

  test("la disponibilité doit être un booléen", () => {
    expect(disponibiliteSchema.safeParse({ disponible: false }).success).toBe(
      true
    );
    expect(
      disponibiliteSchema.safeParse({ disponible: "false" }).success
    ).toBe(false);
  });

  test("les statistiques exigent deux dates valides", () => {
    const manquantes = statistiquesQuerySchema.safeParse({});
    expect(manquantes.success).toBe(false);
    expect(premierMessage(manquantes)).toMatch(/dates/i);

    const invalides = statistiquesQuerySchema.safeParse({
      dateDebut: "pas-une-date",
      dateFin: "2026-12-11",
    });
    expect(invalides.success).toBe(false);
    expect(premierMessage(invalides)).toMatch(/dates/i);
  });

  test("le filtre actif des secteurs accepte les formes prises en charge", () => {
    for (const actif of ["true", "false", "1", "0", "all", "tous", ""]) {
      expect(secteursQuerySchema.safeParse({ actif }).success).toBe(true);
    }

    expect(secteursQuerySchema.safeParse({ actif: "peut-etre" }).success).toBe(
      false
    );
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
