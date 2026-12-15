/**
 * Vérification du script d'initialisation (`npm run seed`) sur un vrai MongoDB.
 *
 * Contrôle les volumes exigés par le cahier des charges, la cohérence des
 * statuts, le verrou de mission unique, les distances et l'exemple de
 * statistiques (2 clôtures à 30 et 90 min + 1 ouverte => total 3, moyenne 60).
 */
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

jest.setTimeout(600000);

let mongod;
let models;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create({
    instance: { launchTimeout: 180000 },
  });

  // Doit être défini AVANT de charger config/env et le script de seed.
  process.env.MONGO_URI = mongod.getUri("geoassist-seed");
  process.env.JWT_SECRET = process.env.JWT_SECRET || "secret-de-test-seed";

  models = {
    User: require("../../src/models/User"),
    Secteur: require("../../src/models/Secteur"),
    Site: require("../../src/models/Site"),
    Intervention: require("../../src/models/Intervention"),
  };

  const { seed } = require("../../src/scripts/seed");
  await seed();
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongod) {
    await mongod.stop();
  }
});

test("crée 2 clients et 3 techniciens", async () => {
  const { User } = models;

  expect(await User.countDocuments({ role: "client" })).toBe(2);
  expect(await User.countDocuments({ role: "technicien" })).toBe(3);

  const clients = await User.find({ role: "client" });
  clients.forEach((client) => {
    // Un client n'a pas de position : le champ doit être absent, pas
    // `{ type: "Point" }` (qui casserait l'index 2dsphere).
    expect(client.toObject().location).toBeUndefined();
  });
});

test("les mots de passe sont hachés et la connexion fonctionne", async () => {
  const authService = require("../../src/services/auth.service");
  const resultat = await authService.connecterUtilisateur(
    "tech.youssef@geoassist.test",
    "Password123!"
  );

  expect(typeof resultat.token).toBe("string");
  expect(resultat.user.role).toBe("technicien");
});

test("crée 3 secteurs dont 2 actifs", async () => {
  const { Secteur } = models;

  expect(await Secteur.countDocuments()).toBe(3);
  expect(await Secteur.countDocuments({ actif: true })).toBe(2);
  expect(await Secteur.countDocuments({ actif: false })).toBe(1);
});

test("crée 6 sites géolocalisés valides", async () => {
  const { Site } = models;
  const sites = await Site.find();

  expect(sites).toHaveLength(6);

  sites.forEach((site) => {
    expect(site.location.type).toBe("Point");
    expect(site.location.coordinates).toHaveLength(2);
    expect(Number.isFinite(site.location.coordinates[0])).toBe(true);
    expect(Number.isFinite(site.location.coordinates[1])).toBe(true);
    expect(site.client).toBeTruthy();
    expect(site.secteur).toBeTruthy();
  });
});

test("crée 10 interventions avec différents statuts", async () => {
  const { Intervention } = models;
  const interventions = await Intervention.find();

  expect(interventions).toHaveLength(10);

  const parStatut = interventions.reduce((acc, item) => {
    acc[item.statut] = (acc[item.statut] || 0) + 1;
    return acc;
  }, {});

  expect(parStatut).toEqual({
    a_prendre_en_charge: 5,
    affectee: 1,
    en_cours: 1,
    terminee: 3,
  });

  interventions.forEach((item) => {
    expect(item.client).toBeTruthy();
    expect(item.secteur).toBeTruthy();
    expect(item.location.type).toBe("Point");
    expect(item.historique.length).toBeGreaterThan(0);
    expect(item.historique[0].statut).toBe("a_prendre_en_charge");
  });
});

test("le verrou missionActive est cohérent avec les missions actives", async () => {
  const { User, Intervention } = models;
  const techniciens = await User.find({ role: "technicien" });

  for (const technicien of techniciens) {
    const actives = await Intervention.countDocuments({
      technicien: technicien._id,
      statut: { $in: ["affectee", "en_cours"] },
    });

    expect(actives).toBeLessThanOrEqual(1);
    expect(technicien.missionActive).toBe(actives === 1);
  }
});

test("la recherche de proximité trie par distance et exclut le site à 60 km", async () => {
  const { User } = models;
  const interventionRepository = require("../../src/repositories/intervention.repository");

  const youssef = await User.findOne({ email: "tech.youssef@geoassist.test" });
  const [longitude, latitude] = youssef.location.coordinates;

  const resultats = await interventionRepository.findProches(
    longitude,
    latitude,
    50000
  );

  expect(resultats).toHaveLength(4);

  const distances = resultats.map((item) => item.distance);
  const triees = [...distances].sort((a, b) => a - b);
  expect(distances).toEqual(triees);
  expect(distances[0]).toBeGreaterThan(0.5);
  expect(distances[0]).toBeLessThan(1.5);
  expect(distances[3]).toBeLessThan(10);

  const titres = resultats.map((item) => item.titre);
  expect(titres).not.toContain("Contrôle annuel site lointain");
});

test("l'exemple de statistiques du cahier des charges est reproduit (total 3, moyenne 60)", async () => {
  const { User } = models;
  const statistiquesRepository = require("../../src/repositories/statistique.repository");

  const alpha = await User.findOne({ email: "client.alpha@geoassist.test" });

  const debut = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
  const fin = new Date(Date.now() + 24 * 60 * 60 * 1000);

  const stats = await statistiquesRepository.getStatsParSecteur(
    alpha._id,
    debut,
    fin
  );

  const nord = stats.find((item) => item.secteur && item.secteur.includes("Nord"));

  expect(nord).toBeDefined();
  expect(nord.total).toBe(3);
  expect(nord.terminees).toBe(2);
  expect(Math.round(nord.delaiMoyen)).toBe(60);
});
