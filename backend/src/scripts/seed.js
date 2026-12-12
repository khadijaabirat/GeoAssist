 
const mongoose = require("mongoose");

const env = require("../config/env");
const { connectDB } = require("../config/db");
const User = require("../models/User");
const Secteur = require("../models/Secteur");
const Site = require("../models/Site");
const Intervention = require("../models/Intervention");

function point(longitude, latitude) {
  return { type: "Point", coordinates: [longitude, latitude] };
}

function minutesAvant(now, minutes) {
  return new Date(now - minutes * 60 * 1000);
}

function construireHistorique(clientId, dateCreation, etapes = []) {
  return [
    { statut: "a_prendre_en_charge", date: dateCreation, auteur: clientId },
    ...etapes,
  ];
}

async function seed() {
  await connectDB();

  if (!mongoose.connection.readyState) {
    throw new Error(
      "MongoDB n'est pas connecté. Vérifiez la variable MONGO_URI dans backend/.env"
    );
  }

  console.log("[seed] Nettoyage des collections...");
  await Promise.all([
    User.deleteMany({}),
    Secteur.deleteMany({}),
    Site.deleteMany({}),
    Intervention.deleteMany({}),
  ]);

  console.log("[seed] Création des secteurs...");
  const [secteurNord, secteurSud, secteurEst] = await Secteur.create([
    { code: "SEC-NORD", libelle: "Casablanca Nord", actif: true },
    { code: "SEC-SUD", libelle: "Casablanca Sud", actif: true },
    { code: "SEC-EST", libelle: "Casablanca Est", actif: false },
  ]);

  console.log("[seed] Création des comptes...");
  const [clientAlpha, clientBeta] = await User.create([
    {
      nom: "Alpha SARL",
      email: "client.alpha@geoassist.test",
      password: "Password123!",
      role: "client",
    },
    {
      nom: "Beta SA",
      email: "client.beta@geoassist.test",
      password: "Password123!",
      role: "client",
    },
  ]);

  const [techYoussef, techSalma, techKarim] = await User.create([
    {
      nom: "Youssef Alami",
      email: "tech.youssef@geoassist.test",
      password: "Password123!",
      role: "technicien",
      disponible: true,
      location: point(-7.5898, 33.5731),
      positionUpdatedAt: new Date(),
      missionActive: false,
    },
    {
      nom: "Salma Idrissi",
      email: "tech.salma@geoassist.test",
      password: "Password123!",
      role: "technicien",
      disponible: true,
      location: point(-7.6, 33.57),
      positionUpdatedAt: new Date(),
      missionActive: true,
    },
    {
      // Troisième technicien : il porte la mission « affectée ».
      // Un technicien ne peut avoir qu'une seule mission active, on ne peut
      // donc pas attribuer deux missions actives à la même personne.
      nom: "Karim Benali",
      email: "tech.karim@geoassist.test",
      password: "Password123!",
      role: "technicien",
      disponible: true,
      location: point(-7.63, 33.59),
      positionUpdatedAt: new Date(),
      missionActive: true,
    },
  ]);

  console.log("[seed] Création des sites géolocalisés...");
  const [siteAlphaNord, siteAlphaEst, siteAlphaSud, siteBetaNord, siteBetaOuest, siteBetaLoin] =
    await Site.create([
      {
        nom: "Entrepôt Alpha Nord",
        adresse: "12 rue des Palmiers, Casablanca",
        client: clientAlpha._id,
        secteur: secteurNord._id,
        location: point(-7.5898, 33.5821), // ~1 km
      },
      {
        nom: "Atelier Alpha Est",
        adresse: "45 avenue de l'Industrie, Casablanca",
        client: clientAlpha._id,
        secteur: secteurNord._id,
        location: point(-7.56, 33.5731), // ~2,8 km
      },
      {
        nom: "Dépôt Alpha Sud",
        adresse: "8 boulevard du Port, Casablanca",
        client: clientAlpha._id,
        secteur: secteurSud._id,
        location: point(-7.5898, 33.545), // ~3,1 km
      },
      {
        nom: "Usine Beta Nord",
        adresse: "3 zone industrielle Nord, Casablanca",
        client: clientBeta._id,
        secteur: secteurNord._id,
        location: point(-7.5898, 33.6), // ~3 km
      },
      {
        nom: "Laboratoire Beta Ouest",
        adresse: "27 route de Rabat, Casablanca",
        client: clientBeta._id,
        secteur: secteurSud._id,
        location: point(-7.65, 33.5731), // ~5,6 km
      },
      {
        nom: "Site Beta Lointain",
        adresse: "Route de Settat, Casablanca",
        client: clientBeta._id,
        secteur: secteurEst._id,
        location: point(-6.94, 33.5731), // ~60 km : exclu du rayon 50 km
      },
    ]);

  const now = Date.now();
  const d1 = new Date(minutesAvant(now, 24 * 60)); // 24 h
  const d2 = new Date(minutesAvant(now, 20 * 60)); // 20 h
  const d4 = new Date(minutesAvant(now, 12 * 60)); // 12 h
  const d5 = new Date(minutesAvant(now, 8 * 60)); // 8 h
  const d6 = new Date(minutesAvant(now, 6 * 60)); // 6 h
  const d7 = new Date(minutesAvant(now, 4 * 60)); // 4 h
  const d8 = new Date(minutesAvant(now, 3 * 60)); // 3 h
  const d9 = new Date(minutesAvant(now, 2 * 60)); // 2 h
  const d10 = new Date(minutesAvant(now, 1 * 60)); // 1 h

  console.log("[seed] Création des interventions...");
  await Intervention.create([
    // ── Demandes ouvertes (client Alpha) ──────────────────────────────
    {
      titre: "Fuite hydraulique sur presse",
      description: "Fuite visible au niveau du vérin principal de la presse.",
      client: clientAlpha._id,
      site: siteAlphaNord._id,
      secteur: secteurNord._id,
      location: siteAlphaNord.location,
      statut: "a_prendre_en_charge",
      technicien: null,
      dateCreation: d1,
      historique: construireHistorique(clientAlpha._id, d1),
      notes: [],
    },
    {
      titre: "Bruit anormal sur compresseur",
      description: "Le compresseur émet un bruit métallique au démarrage.",
      client: clientBeta._id,
      site: siteBetaNord._id,
      secteur: secteurNord._id,
      location: siteBetaNord.location,
      statut: "a_prendre_en_charge",
      technicien: null,
      dateCreation: d2,
      historique: construireHistorique(clientBeta._id, d2),
      notes: [
        {
          auteur: clientBeta._id,
          contenu: "La panne se produit surtout le matin.",
          date: new Date(d2.getTime() + 10 * 60 * 1000),
        },
      ],
    },
    // ── Demandes ouvertes (client Beta) ───────────────────────────────
    {
      titre: "Capteur de température HS",
      description: "La supervision affiche une température erronée.",
      client: clientBeta._id,
      site: siteBetaNord._id,
      secteur: secteurNord._id,
      location: siteBetaNord.location,
      statut: "a_prendre_en_charge",
      technicien: null,
      dateCreation: d4,
      historique: construireHistorique(clientBeta._id, d4),
      notes: [],
    },
    {
      titre: "Vanne bloquée",
      description: "La vanne d'arrivée d'air ne se ferme plus complètement.",
      client: clientBeta._id,
      site: siteBetaOuest._id,
      secteur: secteurSud._id,
      location: siteBetaOuest.location,
      statut: "a_prendre_en_charge",
      technicien: null,
      dateCreation: d5,
      historique: construireHistorique(clientBeta._id, d5),
      notes: [],
    },
    {
      titre: "Contrôle annuel site lointain",
      description: "Demande de contrôle annuel sur le site éloigné.",
      client: clientBeta._id,
      site: siteBetaLoin._id,
      secteur: secteurEst._id,
      location: siteBetaLoin.location,
      statut: "a_prendre_en_charge",
      technicien: null,
      dateCreation: d5,
      historique: construireHistorique(clientBeta._id, d5),
      notes: [],
    },

    // ── Mission affectée (client Alpha) ───────────────────────────────
    {
      titre: "Remplacement d'un roulement",
      description: "Roulement bruyant à remplacer sur le convoyeur.",
      client: clientAlpha._id,
      site: siteAlphaSud._id,
      secteur: secteurSud._id,
      location: siteAlphaSud.location,
      statut: "affectee",
      technicien: techKarim._id,
      dateCreation: d6,
      historique: construireHistorique(clientAlpha._id, d6, [
        {
          statut: "affectee",
          date: new Date(d6.getTime() + 15 * 60 * 1000),
          auteur: techKarim._id,
        },
      ]),
      notes: [],
    },

    // ── Mission en cours (client Alpha) ───────────────────────────────
    {
      titre: "Révision du groupe froid",
      description: "Entretien complet du groupe froid de l'entrepôt.",
      client: clientAlpha._id,
      site: siteAlphaSud._id,
      secteur: secteurSud._id,
      location: siteAlphaSud.location,
      statut: "en_cours",
      technicien: techSalma._id,
      dateCreation: d7,
      historique: construireHistorique(clientAlpha._id, d7, [
        {
          statut: "affectee",
          date: new Date(d7.getTime() + 10 * 60 * 1000),
          auteur: techSalma._id,
        },
        {
          statut: "en_cours",
          date: new Date(d7.getTime() + 20 * 60 * 1000),
          auteur: techSalma._id,
        },
      ]),
      notes: [
        {
          auteur: techSalma._id,
          contenu: "Diagnostic en cours, pièce commandée.",
          date: new Date(d7.getTime() + 30 * 60 * 1000),
        },
      ],
    },

    // ── Missions terminées (30, 45 et 90 minutes) ─────────────────────
    {
      titre: "Panne électrique atelier",
      description: "Disjoncteur général déclenché de façon répétée.",
      client: clientAlpha._id,
      site: siteAlphaEst._id,
      secteur: secteurNord._id,
      location: siteAlphaEst.location,
      statut: "terminee",
      technicien: techYoussef._id,
      dateCreation: d8,
      dateCloture: new Date(d8.getTime() + 30 * 60 * 1000),
      historique: construireHistorique(clientAlpha._id, d8, [
        {
          statut: "affectee",
          date: new Date(d8.getTime() + 5 * 60 * 1000),
          auteur: techYoussef._id,
        },
        {
          statut: "en_cours",
          date: new Date(d8.getTime() + 10 * 60 * 1000),
          auteur: techYoussef._id,
        },
        {
          statut: "terminee",
          date: new Date(d8.getTime() + 30 * 60 * 1000),
          auteur: techYoussef._id,
        },
      ]),
      notes: [
        {
          auteur: clientAlpha._id,
          contenu: "Merci de vérifier le serrage des câbles.",
          date: new Date(d8.getTime() + 2 * 60 * 1000),
        },
      ],
    },
    {
      titre: "Fuite d'huile machine",
      description: "Traces d'huile sous la machine d'usinage.",
      client: clientBeta._id,
      site: siteBetaNord._id,
      secteur: secteurNord._id,
      location: siteBetaNord.location,
      statut: "terminee",
      technicien: techSalma._id,
      dateCreation: d9,
      dateCloture: new Date(d9.getTime() + 90 * 60 * 1000),
      historique: construireHistorique(clientBeta._id, d9, [
        {
          statut: "affectee",
          date: new Date(d9.getTime() + 10 * 60 * 1000),
          auteur: techSalma._id,
        },
        {
          statut: "en_cours",
          date: new Date(d9.getTime() + 20 * 60 * 1000),
          auteur: techSalma._id,
        },
        {
          statut: "terminee",
          date: new Date(d9.getTime() + 90 * 60 * 1000),
          auteur: techSalma._id,
        },
      ]),
      notes: [],
    },
    {
      titre: "Réglage automate",
      description: "Les cycles de production sont désynchronisés.",
      client: clientAlpha._id,
      site: siteAlphaEst._id,
      secteur: secteurNord._id,
      location: siteAlphaEst.location,
      statut: "terminee",
      technicien: techYoussef._id,
      dateCreation: d10,
      dateCloture: new Date(d10.getTime() + 90 * 60 * 1000),
      historique: construireHistorique(clientAlpha._id, d10, [
        {
          statut: "affectee",
          date: new Date(d10.getTime() + 5 * 60 * 1000),
          auteur: techYoussef._id,
        },
        {
          statut: "en_cours",
          date: new Date(d10.getTime() + 15 * 60 * 1000),
          auteur: techYoussef._id,
        },
        {
          statut: "terminee",
          date: new Date(d10.getTime() + 90 * 60 * 1000),
          auteur: techYoussef._id,
        },
      ]),
      notes: [],
    },
  ]);

  console.log("");
  console.log("[seed] Base initialisée avec succès.");
  console.log("─────────────────────────────────────────────");
  console.log("Comptes de démonstration (mot de passe : Password123!)");
  console.log("  Client Alpha    : client.alpha@geoassist.test");
  console.log("  Client Beta     : client.beta@geoassist.test");
  console.log("  Technicien libre: tech.youssef@geoassist.test (peut prendre en charge)");
  console.log("  Technicien      : tech.salma@geoassist.test (mission en cours)");
  console.log("  Technicien      : tech.karim@geoassist.test (mission affectée)");
  console.log("─────────────────────────────────────────────");
  console.log("Secteurs : SEC-NORD, SEC-SUD (actifs), SEC-EST (inactif)");
  console.log("Sites    : 6");
  console.log("Interventions : 10 (5 ouvertes, 1 affectée, 1 en cours, 3 terminées)");
  console.log("");
}

async function main() {
  try {
    await seed();
  } catch (error) {
    console.error("[seed] Échec de l'initialisation :", error);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

if (require.main === module) {
  main();
}

module.exports = { seed, main };
