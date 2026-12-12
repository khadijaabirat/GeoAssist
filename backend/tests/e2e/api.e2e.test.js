/**
 * Tests d'intégration HTTP de bout en bout.
 *
 * Un vrai serveur MongoDB est démarré en mémoire (mongodb-memory-server),
 * l'application Express est montée telle quelle et les endpoints sont
 * appelés avec supertest : routes, middlewares, services, repositories,
 * modèles et agrégations sont donc réellement exécutés.
 */
const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

const app = require("../../src/app");
const User = require("../../src/models/User");
const Secteur = require("../../src/models/Secteur");
const Site = require("../../src/models/Site");
const Intervention = require("../../src/models/Intervention");

jest.setTimeout(600000);

const PASSWORD = "Password123!";

let mongod;
let ctx;

function point(longitude, latitude) {
  return { type: "Point", coordinates: [longitude, latitude] };
}

async function login(email) {
  return request(app)
    .post("/api/auth/login")
    .send({ email, password: PASSWORD });
}

function auth(token) {
  return { Authorization: `Bearer ${token}` };
}

beforeAll(async () => {
  mongod = await MongoMemoryServer.create({
    // Le premier démarrage de mongod sur Windows dépasse les 10 s par défaut.
    instance: { launchTimeout: 180000 },
  });
  await mongoose.connect(mongod.getUri(), { dbName: "geoassist-e2e" });
  await Promise.all([
    User.init(),
    Secteur.init(),
    Site.init(),
    Intervention.init(),
  ]);
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongod) {
    await mongod.stop();
  }
});

beforeEach(async () => {
  await Promise.all([
    User.deleteMany({}),
    Secteur.deleteMany({}),
    Site.deleteMany({}),
    Intervention.deleteMany({}),
  ]);

  const [nord, sud, est] = await Secteur.create([
    { code: "SEC-NORD", libelle: "Casablanca Nord", actif: true },
    { code: "SEC-SUD", libelle: "Casablanca Sud", actif: true },
    { code: "SEC-EST", libelle: "Casablanca Est", actif: false },
  ]);

  const [alpha, beta] = await User.create([
    {
      nom: "Alpha SARL",
      email: "alpha@geoassist.test",
      password: PASSWORD,
      role: "client",
    },
    {
      nom: "Beta SA",
      email: "beta@geoassist.test",
      password: PASSWORD,
      role: "client",
    },
  ]);

  const [youssef, salma] = await User.create([
    {
      nom: "Youssef Alami",
      email: "youssef@geoassist.test",
      password: PASSWORD,
      role: "technicien",
      disponible: true,
      location: point(-7.5898, 33.5731),
    },
    {
      nom: "Salma Idrissi",
      email: "salma@geoassist.test",
      password: PASSWORD,
      role: "technicien",
      disponible: true,
      location: point(-7.5898, 33.5731),
    },
  ]);

  const [siteProche, siteMoyen, siteLoin] = await Site.create([
    {
      nom: "Entrepôt Alpha Nord",
      adresse: "12 rue des Palmiers",
      client: alpha._id,
      secteur: nord._id,
      location: point(-7.5898, 33.5821), // ~1 km
    },
    {
      nom: "Usine Beta Nord",
      adresse: "3 zone industrielle",
      client: beta._id,
      secteur: sud._id,
      location: point(-7.5898, 33.6), // ~3 km
    },
    {
      nom: "Site Alpha Lointain",
      adresse: "Route de Settat",
      client: alpha._id,
      secteur: sud._id,
      location: point(-6.94, 33.5731), // ~60 km
    },
  ]);

  const [tokenAlpha, tokenBeta, tokenYoussef, tokenSalma] = await Promise.all([
    login("alpha@geoassist.test"),
    login("beta@geoassist.test"),
    login("youssef@geoassist.test"),
    login("salma@geoassist.test"),
  ]);

  ctx = {
    nord,
    sud,
    est,
    alpha,
    beta,
    youssef,
    salma,
    siteProche,
    siteMoyen,
    siteLoin,
    tokenAlpha: tokenAlpha.body.token,
    tokenBeta: tokenBeta.body.token,
    tokenYoussef: tokenYoussef.body.token,
    tokenSalma: tokenSalma.body.token,
  };
});

async function creerIntervention(site) {
  const res = await request(app)
    .post("/api/interventions")
    .set(auth(ctx.tokenAlpha))
    .send({
      siteId: site._id.toString(),
      titre: `Panne ${site.nom}`,
      description: "Description de la panne constatée sur site.",
    });
  return res;
}

describe("Infrastructure et authentification", () => {
  test("GET /api/health confirme que la base est connectée", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(res.body.database).toBe("connected");
  });

  test("la racine expose le contrat d'API", async () => {
    const res = await request(app).get("/api");
    expect(res.status).toBe(200);
    expect(res.body.name).toBe("GeoAssist API");
  });

  test("POST /api/auth/login refuse un mauvais mot de passe", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "alpha@geoassist.test", password: "mauvais" });

    expect(res.status).toBe(401);
    expect(res.body.error).toBeDefined();
  });

  test("POST /api/auth/login renvoie un JWT et le profil", async () => {
    const res = await login("alpha@geoassist.test");
    expect(res.status).toBe(200);
    expect(typeof res.body.token).toBe("string");
    expect(res.body.user.role).toBe("client");
    expect(res.body.user.password).toBeUndefined();
  });

  test("GET /api/auth/me renvoie le profil sans mot de passe", async () => {
    const res = await request(app)
      .get("/api/auth/me")
      .set(auth(ctx.tokenAlpha));

    expect(res.status).toBe(200);
    expect(res.body.email).toBe("alpha@geoassist.test");
    expect(res.body.password).toBeUndefined();
  });

  test("une route protégée sans jeton renvoie 401", async () => {
    const res = await request(app).get("/api/sites");
    expect(res.status).toBe(401);
    expect(res.body.error.message).toMatch(/[Jj]eton/);
  });

  test("un jeton invalide renvoie 401", async () => {
    const res = await request(app)
      .get("/api/sites")
      .set(auth("jeton.invalide.xxx"));
    expect(res.status).toBe(401);
  });

  test("un technicien ne peut pas accéder aux sites (403)", async () => {
    const res = await request(app)
      .get("/api/sites")
      .set(auth(ctx.tokenYoussef));
    expect(res.status).toBe(403);
  });

  test("une route inconnue renvoie 404", async () => {
    const res = await request(app).get("/api/inexistant");
    expect(res.status).toBe(404);
  });
});

describe("Secteurs", () => {
  test("GET /api/secteurs ne renvoie que les secteurs actifs", async () => {
    const res = await request(app)
      .get("/api/secteurs")
      .set(auth(ctx.tokenAlpha));

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body.every((s) => s.actif)).toBe(true);
  });

  test("GET /api/secteurs?actif=false renvoie les secteurs inactifs", async () => {
    const res = await request(app)
      .get("/api/secteurs?actif=false")
      .set(auth(ctx.tokenAlpha));

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].code).toBe("SEC-EST");
  });
});

describe("Sites et validation géospatiale", () => {
  test("POST /api/sites rejette des coordonnées hors bornes", async () => {
    const res = await request(app)
      .post("/api/sites")
      .set(auth(ctx.tokenAlpha))
      .send({
        nom: "Site invalide",
        adresse: "1 rue Erreur",
        secteurId: ctx.nord._id.toString(),
        location: point(200, 100),
      });

    expect(res.status).toBe(400);
    expect(JSON.stringify(res.body)).toMatch(/longitude|latitude/i);
  });

  test("POST /api/sites rejette un type GeoJSON non Point", async () => {
    const res = await request(app)
      .post("/api/sites")
      .set(auth(ctx.tokenAlpha))
      .send({
        nom: "Site invalide",
        adresse: "1 rue Erreur",
        secteurId: ctx.nord._id.toString(),
        location: { type: "LineString", coordinates: [-7.58, 33.57] },
      });

    expect(res.status).toBe(400);
  });

  test("POST /api/sites refuse un secteur inactif", async () => {
    const res = await request(app)
      .post("/api/sites")
      .set(auth(ctx.tokenAlpha))
      .send({
        nom: "Site secteur inactif",
        adresse: "1 rue Erreur",
        secteurId: ctx.est._id.toString(),
        location: point(-7.58, 33.57),
      });

    expect(res.status).toBe(400);
    expect(res.body.error.message).toMatch(/désactivé|inactif/i);
  });

  test("POST /api/sites crée un site géolocalisé", async () => {
    const res = await request(app)
      .post("/api/sites")
      .set(auth(ctx.tokenAlpha))
      .send({
        nom: "Nouvel atelier",
        adresse: "10 rue Exemple",
        secteurId: ctx.nord._id.toString(),
        location: point(-7.59, 33.58),
      });

    expect(res.status).toBe(201);
    expect(res.body.location.coordinates).toEqual([-7.59, 33.58]);
    expect(res.body.client.toString()).toBe(ctx.alpha._id.toString());
  });

  test("GET /api/sites isole les sites par client", async () => {
    const alpha = await request(app)
      .get("/api/sites")
      .set(auth(ctx.tokenAlpha));
    const beta = await request(app).get("/api/sites").set(auth(ctx.tokenBeta));

    expect(alpha.status).toBe(200);
    expect(beta.status).toBe(200);
    expect(alpha.body).toHaveLength(2);
    expect(beta.body).toHaveLength(1);
    expect(beta.body[0].nom).toBe("Usine Beta Nord");
  });

  test("un client ne peut pas modifier le site d'un autre client", async () => {
    const res = await request(app)
      .patch(`/api/sites/${ctx.siteProche._id}`)
      .set(auth(ctx.tokenBeta))
      .send({ nom: "Piratage" });

    expect(res.status).toBe(403);
  });

  test("le propriétaire peut modifier le nom d'un site", async () => {
    const res = await request(app)
      .patch(`/api/sites/${ctx.siteProche._id}`)
      .set(auth(ctx.tokenAlpha))
      .send({ nom: "Entrepôt renommé" });

    expect(res.status).toBe(200);
    expect(res.body.nom).toBe("Entrepôt renommé");
  });
});

describe("Signalement d'une intervention", () => {
  test("POST /api/interventions exige une description", async () => {
    const res = await request(app)
      .post("/api/interventions")
      .set(auth(ctx.tokenAlpha))
      .send({ siteId: ctx.siteProche._id.toString(), titre: "Sans description" });

    expect(res.status).toBe(400);
    expect(res.body.error.message).toMatch(/description/i);
  });

  test("POST /api/interventions refuse le site d'un autre client", async () => {
    const res = await request(app)
      .post("/api/interventions")
      .set(auth(ctx.tokenAlpha))
      .send({
        siteId: ctx.siteMoyen._id.toString(),
        titre: "Panne",
        description: "Tentative sur le site de Beta.",
      });

    expect(res.status).toBe(403);
  });

  test("POST /api/interventions crée la demande avec client, secteur et historique", async () => {
    const res = await creerIntervention(ctx.siteProche);

    expect(res.status).toBe(201);
    expect(res.body.statut).toBe("a_prendre_en_charge");
    expect(res.body.client._id || res.body.client).toBeTruthy();
    expect(res.body.secteur.code).toBe("SEC-NORD");
    expect(res.body.location.coordinates).toEqual([-7.5898, 33.5821]);
    expect(res.body.historique).toHaveLength(1);
    expect(res.body.historique[0].statut).toBe("a_prendre_en_charge");
    expect(res.body.technicien).toBeNull();
  });

  test("GET /api/interventions isole les demandes par client", async () => {
    await creerIntervention(ctx.siteProche);

    const alpha = await request(app)
      .get("/api/interventions")
      .set(auth(ctx.tokenAlpha));
    const beta = await request(app)
      .get("/api/interventions")
      .set(auth(ctx.tokenBeta));

    expect(alpha.status).toBe(200);
    expect(alpha.body).toHaveLength(1);
    expect(beta.body).toHaveLength(0);
  });

  test("GET /api/interventions filtre par statut et par secteur", async () => {
    await creerIntervention(ctx.siteProche);
    await creerIntervention(ctx.siteLoin);

    const parSecteur = await request(app)
      .get(`/api/interventions?secteur=${ctx.est._id}`)
      .set(auth(ctx.tokenAlpha));

    expect(parSecteur.status).toBe(200);
    expect(parSecteur.body).toHaveLength(0);

    const parStatut = await request(app)
      .get("/api/interventions?statut=a_prendre_en_charge")
      .set(auth(ctx.tokenAlpha));

    expect(parStatut.body).toHaveLength(2);

    const statutVide = await request(app)
      .get("/api/interventions?statut=terminee")
      .set(auth(ctx.tokenAlpha));

    expect(statutVide.body).toHaveLength(0);
  });

  test("GET /api/interventions/:id refuse un client non auteur", async () => {
    const created = await creerIntervention(ctx.siteProche);

    const res = await request(app)
      .get(`/api/interventions/${created.body._id}`)
      .set(auth(ctx.tokenBeta));

    expect(res.status).toBe(403);
  });
});

describe("Proximité et prise en charge", () => {
  test("la recherche proche exige un technicien disponible", async () => {
    await request(app)
      .patch("/api/techniciens/me/disponibilite")
      .set(auth(ctx.tokenYoussef))
      .send({ disponible: false });

    const res = await request(app)
      .get("/api/interventions/proches?rayon=10")
      .set(auth(ctx.tokenYoussef));

    expect(res.status).toBe(403);
  });

  test("la position enregistrée est validée avant sauvegarde", async () => {
    const res = await request(app)
      .patch("/api/techniciens/me/position")
      .set(auth(ctx.tokenYoussef))
      .send({ location: point(-7.5898, 120) });

    expect(res.status).toBe(400);
  });

  test("PATCH /api/techniciens/me/position enregistre la position", async () => {
    const res = await request(app)
      .patch("/api/techniciens/me/position")
      .set(auth(ctx.tokenYoussef))
      .send({ location: point(-7.6, 33.58) });

    expect(res.status).toBe(200);
    expect(res.body.location.coordinates).toEqual([-7.6, 33.58]);
  });

  test("GET /api/interventions/proches trie par distance et respecte le rayon", async () => {
    await creerIntervention(ctx.siteProche); // ~1 km
    // Le site moyen appartient à Beta : on crée sa demande avec le jeton Beta.
    await request(app)
      .post("/api/interventions")
      .set(auth(ctx.tokenBeta))
      .send({
        siteId: ctx.siteMoyen._id.toString(),
        titre: "Panne Beta",
        description: "Demande du client Beta sur son propre site.",
      });

    // Site lointain (~60 km) soumis par Alpha.
    await creerIntervention(ctx.siteLoin);

    const res = await request(app)
      .get("/api/interventions/proches?rayon=10")
      .set(auth(ctx.tokenYoussef));

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body[0].distance).toBeLessThan(res.body[1].distance);
    expect(res.body[0].distance).toBeGreaterThan(0.5);
    expect(res.body[0].distance).toBeLessThan(1.5);
    expect(res.body[0].secteur.libelle).toBeTruthy();
    expect(res.body[0].site.nom).toBe("Entrepôt Alpha Nord");
  });

  test("un rayon invalide est rejeté", async () => {
    const res = await request(app)
      .get("/api/interventions/proches?rayon=500")
      .set(auth(ctx.tokenYoussef));

    expect(res.status).toBe(400);
  });

  test("une prise en charge valide affecte le technicien et l'historique", async () => {
    const created = await creerIntervention(ctx.siteProche);

    const res = await request(app)
      .patch(`/api/interventions/${created.body._id}/prise-en-charge`)
      .set(auth(ctx.tokenYoussef))
      .send({ rayon: 10 });

    expect(res.status).toBe(200);
    expect(res.body.statut).toBe("affectee");
    expect(res.body.technicien.email).toBe("youssef@geoassist.test");
    expect(res.body.historique.map((h) => h.statut)).toEqual([
      "a_prendre_en_charge",
      "affectee",
    ]);

    const technicien = await User.findById(ctx.youssef._id);
    expect(technicien.missionActive).toBe(true);
  });

  test("une intervention hors rayon ne peut pas être prise en charge", async () => {
    const created = await creerIntervention(ctx.siteLoin); // ~60 km

    const res = await request(app)
      .patch(`/api/interventions/${created.body._id}/prise-en-charge`)
      .set(auth(ctx.tokenYoussef))
      .send({ rayon: 10 });

    expect(res.status).toBe(409);

    const technicien = await User.findById(ctx.youssef._id);
    expect(technicien.missionActive).toBe(false);
  });

  test("un technicien déjà occupé ne peut pas prendre une seconde mission", async () => {
    const premier = await creerIntervention(ctx.siteProche);
    const second = await creerIntervention(ctx.siteProche);

    await request(app)
      .patch(`/api/interventions/${premier.body._id}/prise-en-charge`)
      .set(auth(ctx.tokenYoussef))
      .send({ rayon: 10 });

    const res = await request(app)
      .patch(`/api/interventions/${second.body._id}/prise-en-charge`)
      .set(auth(ctx.tokenYoussef))
      .send({ rayon: 10 });

    expect(res.status).toBe(409);
    expect(res.body.error.message).toMatch(/déjà une intervention active/i);
  });

  test("deux techniciens concurrents : une seule prise en charge réussit", async () => {
    const created = await creerIntervention(ctx.siteProche);
    const url = `/api/interventions/${created.body._id}/prise-en-charge`;

    const [a, b] = await Promise.all([
      request(app).patch(url).set(auth(ctx.tokenYoussef)).send({ rayon: 10 }),
      request(app).patch(url).set(auth(ctx.tokenSalma)).send({ rayon: 10 }),
    ]);

    const statuts = [a.status, b.status].sort();
    expect(statuts).toEqual([200, 409]);
  });
});

describe("Cycle de vie et notes", () => {
  test("impossible de terminer une intervention encore affectée (409)", async () => {
    const created = await creerIntervention(ctx.siteProche);
    await request(app)
      .patch(`/api/interventions/${created.body._id}/prise-en-charge`)
      .set(auth(ctx.tokenYoussef))
      .send({ rayon: 10 });

    const res = await request(app)
      .patch(`/api/interventions/${created.body._id}/statut`)
      .set(auth(ctx.tokenYoussef))
      .send({ statut: "terminee" });

    expect(res.status).toBe(409);
    expect(res.body.error.message).toMatch(/en cours/i);
  });

  test("le technicien non affecté ne peut pas changer le statut (403)", async () => {
    const created = await creerIntervention(ctx.siteProche);
    await request(app)
      .patch(`/api/interventions/${created.body._id}/prise-en-charge`)
      .set(auth(ctx.tokenYoussef))
      .send({ rayon: 10 });

    const res = await request(app)
      .patch(`/api/interventions/${created.body._id}/statut`)
      .set(auth(ctx.tokenSalma))
      .send({ statut: "en_cours" });

    expect(res.status).toBe(403);
  });

  test("un statut non autorisé est rejeté", async () => {
    const created = await creerIntervention(ctx.siteProche);

    const res = await request(app)
      .patch(`/api/interventions/${created.body._id}/statut`)
      .set(auth(ctx.tokenYoussef))
      .send({ statut: "terminee_directe" });

    expect(res.status).toBe(400);
  });

  test("cycle complet : affectée → en cours → terminée", async () => {
    const created = await creerIntervention(ctx.siteProche);
    const id = created.body._id;

    await request(app)
      .patch(`/api/interventions/${id}/prise-en-charge`)
      .set(auth(ctx.tokenYoussef))
      .send({ rayon: 10 });

    const enCours = await request(app)
      .patch(`/api/interventions/${id}/statut`)
      .set(auth(ctx.tokenYoussef))
      .send({ statut: "en_cours" });

    expect(enCours.status).toBe(200);
    expect(enCours.body.statut).toBe("en_cours");

    const terminee = await request(app)
      .patch(`/api/interventions/${id}/statut`)
      .set(auth(ctx.tokenYoussef))
      .send({ statut: "terminee" });

    expect(terminee.status).toBe(200);
    expect(terminee.body.statut).toBe("terminee");
    expect(terminee.body.dateCloture).toBeTruthy();
    expect(terminee.body.historique.map((h) => h.statut)).toEqual([
      "a_prendre_en_charge",
      "affectee",
      "en_cours",
      "terminee",
    ]);

    const technicien = await User.findById(ctx.youssef._id);
    expect(technicien.missionActive).toBe(false);
  });

  test("le client auteur peut ajouter une note", async () => {
    const created = await creerIntervention(ctx.siteProche);

    const res = await request(app)
      .post(`/api/interventions/${created.body._id}/notes`)
      .set(auth(ctx.tokenAlpha))
      .send({ contenu: "Merci d'intervenir avant 17 h." });

    expect(res.status).toBe(201);
    expect(res.body.notes).toHaveLength(1);
    expect(res.body.notes[0].contenu).toBe("Merci d'intervenir avant 17 h.");
    expect(res.body.notes[0].auteur.email).toBe("alpha@geoassist.test");
  });

  test("une note vide est rejetée", async () => {
    const created = await creerIntervention(ctx.siteProche);

    const res = await request(app)
      .post(`/api/interventions/${created.body._id}/notes`)
      .set(auth(ctx.tokenAlpha))
      .send({ contenu: "   " });

    expect(res.status).toBe(400);
  });

  test("un autre client ne peut pas ajouter de note (403)", async () => {
    const created = await creerIntervention(ctx.siteProche);

    const res = await request(app)
      .post(`/api/interventions/${created.body._id}/notes`)
      .set(auth(ctx.tokenBeta))
      .send({ contenu: "Intrusion" });

    expect(res.status).toBe(403);
  });

  test("impossible d'ajouter une note à une intervention terminée", async () => {
    const created = await creerIntervention(ctx.siteProche);
    const id = created.body._id;

    await request(app)
      .patch(`/api/interventions/${id}/prise-en-charge`)
      .set(auth(ctx.tokenYoussef))
      .send({ rayon: 10 });
    await request(app)
      .patch(`/api/interventions/${id}/statut`)
      .set(auth(ctx.tokenYoussef))
      .send({ statut: "en_cours" });
    await request(app)
      .patch(`/api/interventions/${id}/statut`)
      .set(auth(ctx.tokenYoussef))
      .send({ statut: "terminee" });

    const res = await request(app)
      .post(`/api/interventions/${id}/notes`)
      .set(auth(ctx.tokenAlpha))
      .send({ contenu: "Trop tard" });

    expect(res.status).toBe(400);
  });
});

describe("Statistiques par secteur", () => {
  async function creerInterventionTerminee(site, dureeMinutes) {
    const dateCreation = new Date();
    const dateCloture = new Date(dateCreation.getTime() + dureeMinutes * 60000);

    return Intervention.create({
      titre: "Intervention terminée",
      description: "Créée directement pour les statistiques.",
      client: ctx.alpha._id,
      site: site._id,
      secteur: site.secteur,
      location: site.location,
      statut: "terminee",
      technicien: ctx.youssef._id,
      dateCreation,
      dateCloture,
      historique: [
        {
          statut: "a_prendre_en_charge",
          date: dateCreation,
          auteur: ctx.alpha._id,
        },
        { statut: "terminee", date: dateCloture, auteur: ctx.youssef._id },
      ],
    });
  }

  test("les deux dates sont obligatoires", async () => {
    const res = await request(app)
      .get("/api/statistiques/secteurs")
      .set(auth(ctx.tokenAlpha));

    expect(res.status).toBe(400);
  });

  test("une date de début postérieure à la fin est refusée", async () => {
    const res = await request(app)
      .get("/api/statistiques/secteurs?dateDebut=2026-12-11&dateFin=2026-12-01")
      .set(auth(ctx.tokenAlpha));

    expect(res.status).toBe(400);
  });

  test("calcule total, terminées et délai moyen par secteur", async () => {
    await creerInterventionTerminee(ctx.siteProche, 30);
    await creerInterventionTerminee(ctx.siteProche, 90);
    await creerInterventionTerminee(ctx.siteLoin, 45);

    const aujourdhui = new Date().toISOString().slice(0, 10);
    const res = await request(app)
      .get(
        `/api/statistiques/secteurs?dateDebut=${aujourdhui}&dateFin=${aujourdhui}`
      )
      .set(auth(ctx.tokenAlpha));

    expect(res.status).toBe(200);

    const nord = res.body.find((s) => s.secteur.includes("Nord"));
    const sud = res.body.find((s) => s.secteur.includes("Sud"));

    expect(nord.total).toBe(2);
    expect(nord.terminees).toBe(2);
    expect(Math.round(nord.delaiMoyen)).toBe(60);

    expect(sud.total).toBe(1);
    expect(sud.terminees).toBe(1);
  });

  test("dateFin sans heure inclut toute la journée (23:59:59)", async () => {
    await creerInterventionTerminee(ctx.siteProche, 30);

    const aujourdhui = new Date().toISOString().slice(0, 10);
    const res = await request(app)
      .get(
        `/api/statistiques/secteurs?dateDebut=${aujourdhui}&dateFin=${aujourdhui}`
      )
      .set(auth(ctx.tokenAlpha));

    expect(res.status).toBe(200);
    expect(res.body[0].total).toBe(1);
  });

  test("les statistiques n'incluent pas les interventions d'un autre client", async () => {
    await creerInterventionTerminee(ctx.siteProche, 30);

    const aujourdhui = new Date().toISOString().slice(0, 10);
    const res = await request(app)
      .get(
        `/api/statistiques/secteurs?dateDebut=${aujourdhui}&dateFin=${aujourdhui}`
      )
      .set(auth(ctx.tokenBeta));

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(0);
  });

  test("un technicien ne peut pas consulter les statistiques (403)", async () => {
    const res = await request(app)
      .get("/api/statistiques/secteurs?dateDebut=2026-12-01&dateFin=2026-12-11")
      .set(auth(ctx.tokenYoussef));

    expect(res.status).toBe(403);
  });
});
