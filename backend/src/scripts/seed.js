/**
 * Script d'Initialisation de la Base de Données (Seed Data)
 * GEOAS-80 — Données de test pour le développement et les tests
 *
 * Exécution : node backend/src/scripts/seed.js
 */

const mongoose = require("mongoose");
const mongoosePaginate = require("mongoose-paginate-v2");
const mongooseDelete = require("mongoose-delete");
const bcrypt = require("bcryptjs");

const APIFeatures = require("../utils/apiFeatures");
const User = require("../models/User");
const Site = require("../models/Site");
const Secteur = require("../models/Secteur");
const Intervention = require("../models/Intervention");

mongoose.connect(process.env.MONGO_URI).then(() => console.log("✅ Connexion MongoDB établie"));

const DOMAIN = "http://localhost:5000";

const sectors = [
  { code: "SECT-A", libelle: "Secteur Nord", actif: true },
  { code: "SECT-B", libelle: "Secteur Sud", actif: false },
  { code: "SECT-C", libelle: "Secteur Est", actif: true },
];

const clients = [
  {
    nom: "Entreprise A",
    email: "contact@entreprise-a.com",
    password: "password123",
    role: "client",
    disponible: false,
  },
  {
    nom: "Entreprise B",
    email: "contact@entreprise-b.com",
    password: "password123",
    role: "client",
    disponible: false,
  },
];

const technicians = [
  {
    nom: "Tech Mohamed",
    email: "tech@email.com",
    password: "password123",
    role: "technicien",
    disponible: true,
  },
  {
    nom: "Tech Sophie",
    email: "tech2@email.com",
    password: "password123",
    role: "technicien",
    disponible: true,
  },
];

const sites = [
  {
    nom: "Site A1",
    adresse: "123 Rue Principale, Paris",
    secteur: "SECT-A",
    localisation: { type: "Point", coordinates: [2.3522, 48.8566] },
  },
  {
    nom: "Site B1",
    adresse: "45 Avenue Centrale, Lyon",
    secteur: "SECT-B",
    localisation: { type: "Point", coordinates: [4.8282, 45.7647] },
  },
  {
    nom: "Site C1",
    adresse: "78 Avenue Centrale, Lyon",
    secteur: "SECT-C",
    localisation: { type: "Point", coordinates: [4.8566, 45.7247] },
  },
  {
    nom: "Site A2",
    adresse: "30 Avenue Centrale, Paris",
    secteur: "SECT-A",
    localisation: { type: "Point", coordinates: [2.3582, 48.8766] },
  },
  {
    nom: "Site B2",
    adresse: "55 Avenue Centrale, Lyon",
    secteur: "SECT-B",
    localisation: { type: "Point", coordinates: [4.8247, 45.7682] },
  },
  {
    nom: "Site C2",
    adresse: "88 Avenue Centrale, Lyon",
    secteur: "SECT-C",
    localisation: { type: "Point", coordinates: [4.8527, 45.7217] },
  },
];

async function seedDatabase() {
  // Seed Sectors
  for (const secteur of sectors) {
    const existing = await Secteur.findOne({ code: secteur.code });
    if (!existing) {
      await Secteur.create(secteur);
      console.log(`✅ Secteur créé : ${secteur.code}`);
    } else {
      console.log(`⚠️ Secteur existe déja : ${secteur.code}`);
    }
  }

  // Seed Clients
  for (const client of clients) {
    const existing = await User.findOne({ email: client.email });
    if (!existing) {
      const hashedPassword = await bcrypt.hash(client.password, 10);
      const user = new User({
        nom: client.nom,
        email: client.email,
        password: hashedPassword,
        role: client.role,
        disponible: client.disponible,
      });
      await user.save();
      console.log(`✅ Client créé : ${client.email}`);
    } else {
      console.log(`⚠️ Client existe déja : ${client.email}`);
    }
  }

  // Seed Technicians
  for (const tech of technicians) {
    const existing = await User.findOne({ email: tech.email });
    if (!existing) {
      const hashedPassword = await bcrypt.hash(tech.password, 10);
      const user = new User({
        nom: tech.nom,
        email: tech.email,
        password: hashedPassword,
        role: tech.role,
        disponible: tech.disponible,
      });
      await user.save();
      console.log(`✅ Technicien créé : ${tech.email}`);
    } else {
      console.log(`⚠️ Technicien existe déja : ${tech.email}`);
    }
  }

  // Seed Sites
  for (const site of sites) {
    const existing = await Site.findOne({ localisation: site.location });
    if (!existing) {
      const site = new Site({
        nom: site.nom,
        adresse: site.adresse,
        client: clients.find((c) => c.nom === "Entreprise A")._id,
        secteur: sectors.find((s) => s.code === site.secteur)._id,
        location: site.location,
      });
      await site.save();
      console.log(`✅ Site créé : ${site.nom}`);
    } else {
      console.log(`⚠️ Site existe déja : ${site.nom}`);
    }
  }

  // Seed Interventions (10 interventions avec différents statuts)
  const now = new Date();
  const nowPlus1Week = new Date();
  nowPlus1Week.setDate(now.getDate() + 7);
  const nowPlus2Weeks = new Date();
  nowPlus2Weeks.setDate(now.getDate() + 14);
  const nowPlus1Month = new Date();
  nowPlus1Month.setMonth(now.getMonth() + 1);

  const interventions = [
    {
      titre: "Intervention de urgence - Groupe électrogène",
      description: "Panne électrique sur site industriel",
      secteur: "SECT-A",
      localisation: { type: "Point", coordinates: [2.3522, 48.8566] },
      dateCloture: null,
    },
    {
      titre: "Remplacement deduleur solaire",
      description: "Panne onduleur sur toiture",
      secteur: "SECT-B",
      localisation: { type: "Point", coordinates: [4.8282, 45.7647] },
      dateCloture: null,
    },
    {
      titre: "Remplacement deduleur solaire",
      secteur: "SECT-C",
      localisation: { type: "Point", coordinates: [4.8566, 45.7247] },
      dateCloture: null,
    },
    {
      titre: "Remplacement deduleur solaire",
      secteur: "SECT-A",
      localisation: { type: "Point", coordinates: [2.3522, 48.8566] },
      dateCloture: null,
    },
    {
      titre: "Remplacement deduleur solaire",
      secteur: "SECT-B",
      localisation: { type: "Point", coordinates: [4.8282, 45.7647] },
      dateCloture: null,
    },
    {
      titre: "Remplacement deduleur solaire",
      secteur: "SECT-C",
      localisation: { type: "Point", coordinates: [4.8566, 45.7247] },
      dateCloture: null,
    },
    {
      titre: "Remplacement deduleur solaire",
      secteur: "SECT-A",
      localisation: { type: "Point", coordinates: [2.3522, 48.8566] },
      dateCloture: null,
    },
    {
      titre: "Remplacement deduleur solaire",
      secteur: "SECT-B",
      localisation: { type: "Point", coordinates: [4.8282, 45.7647] },
      dateCloture: nowPlus1Week,
    },
    {
      titre: "Remplacement deduleur solaire",
      secteur: "SECT-C",
      localisation: { type: "Point", coordinates: [4.8566, 45.7247] },
      dateCloture: nowPlus2Weeks,
    },
    {
      titre: "Remplacement deduleur solaire",
      secteur: "SECT-A",
      localisation: { type: "Point", coordinates: [2.3522, 48.8566] },
      dateCloture: nowPlus1Month,
    },
  ];

  // Create interventions with different statuses
  const statuses = ["a_prendre_en_charge", "affichee", "en_cours", "terminee"];
  
  for (let i = 0; i < interventions.length; i++) {
    const intervention = interventions[i];
    const status = statuses[i % 4];
    const dateCloture = interventions[i].dateCloture ? new Date(interventions[i].dateCloture) : null;
    
    const site = await Site.findOne({ secteur: interventions[i].secteur });
    
    const intervention = new Intervention({
      titre: interventions[i].titre,
      description: interventions[i].description,
      site: interventions[i]._id,
      localisation: interventions[i].location,
      statut: interventions[i].statut,
      dateCloture: interventions[i].dateCloture,
    });
    await intervention.save();
    console.log(`✅ Intervention créée : ${interventions[i].titre}`);
  }

  console.log("🌱 Seed data completed successfully!");
  mongoose.connection.close();
}

seedDatabase();
