/**
 * Test de fumée réel : API GeoAssist connectée à un vrai MongoDB local.
 *
 * Prérequis : `npm run db` puis `npm run seed` puis `npm start`.
 * Usage     : node src/scripts/smoke-test.js
 */
const BASE = process.env.SMOKE_URL || "http://127.0.0.1:5000/api";

let reussis = 0;
let echoues = 0;

function ok(label, condition, detail) {
  if (condition) {
    reussis += 1;
    console.log(`  OK   ${label}`);
  } else {
    echoues += 1;
    console.log(
      `  FAIL ${label}${detail !== undefined ? " -> " + JSON.stringify(detail) : ""}`
    );
  }
}

async function appel(methode, chemin, { token, body } = {}) {
  const entetes = { "Content-Type": "application/json" };
  if (token) entetes.Authorization = `Bearer ${token}`;

  const reponse = await fetch(`${BASE}${chemin}`, {
    method: methode,
    headers: entetes,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  let donnees = null;
  try {
    donnees = await reponse.json();
  } catch (_e) {
    donnees = null;
  }

  return { statut: reponse.status, donnees };
}

async function connexion(email) {
  const { statut, donnees } = await appel("POST", "/auth/login", {
    body: { email, password: "Password123!" },
  });
  if (statut !== 200 || !donnees || !donnees.token) {
    throw new Error(`Connexion impossible pour ${email} (${statut})`);
  }
  return donnees.token;
}

function point(longitude, latitude) {
  return { type: "Point", coordinates: [longitude, latitude] };
}

async function main() {
  console.log(`\n[smoke] Cible : ${BASE}\n`);

  // 1. Santé de l'API
  const sante = await appel("GET", "/health");
  ok(
    "GET /api/health répond et voit la base connectée",
    sante.statut === 200 && sante.donnees.status === "ok" && sante.donnees.database === "connected",
    sante.donnees
  );

  // 2. Authentification
  const tokenAlpha = await connexion("client.alpha@geoassist.test");
  const tokenBeta = await connexion("client.beta@geoassist.test");
  const tokenTech = await connexion("tech.youssef@geoassist.test");
  const tokenSalma = await connexion("tech.salma@geoassist.test");
  ok("login client alpha", Boolean(tokenAlpha));
  ok("login client beta", Boolean(tokenBeta));
  ok("login technicien libre", Boolean(tokenTech));
  ok("login technicienne déjà occupée", Boolean(tokenSalma));

  const mauvaisMdp = await appel("POST", "/auth/login", {
    body: { email: "client.alpha@geoassist.test", password: "faux" },
  });
  ok("login refuse un mauvais mot de passe", mauvaisMdp.statut === 401, mauvaisMdp.donnees);

  const sansToken = await appel("GET", "/sites");
  ok("route protégée sans token -> 401", sansToken.statut === 401, sansToken.donnees);

  const mauvaisRole = await appel("GET", "/secteurs", { token: tokenTech });
  ok("un technicien ne peut pas lister les secteurs -> 403", mauvaisRole.statut === 403, mauvaisRole.donnees);

  // 3. Profil
  const moi = await appel("GET", "/auth/me", { token: tokenAlpha });
  ok(
    "GET /auth/me renvoie le bon compte",
    moi.statut === 200 && moi.donnees.email === "client.alpha@geoassist.test",
    moi.donnees
  );

  // 4. Secteurs : actifs par défaut
  const secteurs = await appel("GET", "/secteurs", { token: tokenAlpha });
  const listeSecteurs = secteurs.donnees;
  ok(
    "GET /secteurs ne renvoie que 2 secteurs actifs par défaut",
    secteurs.statut === 200 &&
      Array.isArray(listeSecteurs) &&
      listeSecteurs.length === 2 &&
      listeSecteurs.every((s) => s.actif),
    listeSecteurs
  );

  const secteursTous = await appel("GET", "/secteurs?actif=all", { token: tokenAlpha });
  ok(
    "GET /secteurs?actif=all renvoie les 3 secteurs",
    secteursTous.statut === 200 && Array.isArray(secteursTous.donnees) && secteursTous.donnees.length === 3,
    secteursTous.donnees
  );

  // 5. Sites : isolation par client
  const sitesAlpha = await appel("GET", "/sites", { token: tokenAlpha });
  const sitesBeta = await appel("GET", "/sites", { token: tokenBeta });
  const listeSitesAlpha = sitesAlpha.donnees;
  const listeSitesBeta = sitesBeta.donnees;
  ok(
    "GET /sites client alpha -> 3 sites",
    sitesAlpha.statut === 200 && Array.isArray(listeSitesAlpha) && listeSitesAlpha.length === 3,
    listeSitesAlpha
  );
  ok(
    "GET /sites client beta -> 3 sites",
    sitesBeta.statut === 200 && Array.isArray(listeSitesBeta) && listeSitesBeta.length === 3,
    listeSitesBeta
  );

  const idsAlpha = new Set((listeSitesAlpha || []).map((s) => s._id));
  ok(
    "les sites des deux clients sont disjoints",
    (listeSitesBeta || []).every((s) => !idsAlpha.has(s._id)),
    listeSitesBeta
  );

  const siteAlphaId = listeSitesAlpha[0]._id;
  const modification = await appel("PATCH", `/sites/${siteAlphaId}`, {
    token: tokenBeta,
    body: { nom: "Tentative de modification" },
  });
  ok(
    "un client ne peut pas modifier le site d'un autre -> 403",
    modification.statut === 403,
    modification.donnees
  );

  // 6. Création d'un site avec validation GeoJSON
  const secteurActif = listeSecteurs[0]._id;
  const siteInvalide = await appel("POST", "/sites", {
    token: tokenAlpha,
    body: {
      nom: "Site invalide",
      adresse: "Nulle part",
      secteurId: secteurActif,
      location: point(200, 100),
    },
  });
  ok("POST /sites refuse des coordonnées invalides -> 400", siteInvalide.statut === 400, siteInvalide.donnees);

  const secteurInactif = secteursTous.donnees.find((s) => !s.actif)._id;
  const siteSecteurInactif = await appel("POST", "/sites", {
    token: tokenAlpha,
    body: {
      nom: "Site secteur inactif",
      adresse: "Zone fermée",
      secteurId: secteurInactif,
      location: point(-7.59, 33.575),
    },
  });
  ok("POST /sites refuse un secteur inactif -> 400", siteSecteurInactif.statut === 400, siteSecteurInactif.donnees);

  const siteValide = await appel("POST", "/sites", {
    token: tokenAlpha,
    body: {
      nom: "Dépôt smoke test",
      adresse: "1 rue du Test",
      secteurId: secteurActif,
      location: point(-7.59, 33.575),
    },
  });
  ok("POST /sites crée un site valide -> 201", siteValide.statut === 201, siteValide.donnees);
  const siteCree = siteValide.donnees;

  // 7. Interventions du client
  const interventionsAlpha = await appel("GET", "/interventions", { token: tokenAlpha });
  ok(
    "GET /interventions client alpha -> 5",
    interventionsAlpha.statut === 200 &&
      Array.isArray(interventionsAlpha.donnees) &&
      interventionsAlpha.donnees.length === 5,
    Array.isArray(interventionsAlpha.donnees) ? interventionsAlpha.donnees.length : interventionsAlpha.donnees
  );

  const filtrees = await appel("GET", "/interventions?statut=terminee", { token: tokenAlpha });
  ok(
    "filtre statut=terminee ne renvoie que des terminees",
    filtrees.statut === 200 &&
      Array.isArray(filtrees.donnees) &&
      filtrees.donnees.length > 0 &&
      filtrees.donnees.every((i) => i.statut === "terminee"),
    filtrees.donnees
  );

  // 8. Création d'une intervention
  const nouvelle = await appel("POST", "/interventions", {
    token: tokenAlpha,
    body: {
      titre: "Panne smoke test",
      description: "Test automatique de bout en bout sur la vraie base.",
      siteId: siteCree._id,
    },
  });
  ok("POST /interventions crée une demande -> 201", nouvelle.statut === 201, nouvelle.donnees);
  const intervention = nouvelle.donnees || {};
  ok(
    "la demande contient client, secteur et historique",
    Boolean(intervention.client) &&
      Boolean(intervention.secteur) &&
      Array.isArray(intervention.historique) &&
      intervention.historique.length > 0,
    intervention
  );
  ok(
    "le secteur est peuplé (code présent)",
    Boolean(intervention.secteur && intervention.secteur.code),
    intervention.secteur
  );

  const descriptionManquante = await appel("POST", "/interventions", {
    token: tokenAlpha,
    body: { titre: "Sans description", siteId: siteCree._id },
  });
  ok(
    "POST /interventions exige une description -> 400",
    descriptionManquante.statut === 400,
    descriptionManquante.donnees
  );

  // 9. Recherche de proximité (technicien libre)
  const position = await appel("PATCH", "/techniciens/me/position", {
    token: tokenTech,
    body: { location: point(-7.5898, 33.5731) },
  });
  ok("PATCH position du technicien -> 200", position.statut === 200, position.donnees);

  const positionInvalide = await appel("PATCH", "/techniciens/me/position", {
    token: tokenTech,
    body: { location: point(0, 95) },
  });
  ok("position hors bornes rejetée -> 400", positionInvalide.statut === 400, positionInvalide.donnees);

  const proches = await appel("GET", "/interventions/proches?rayon=10", { token: tokenTech });
  const listeProches = proches.donnees;
  ok(
    "GET /interventions/proches -> 200",
    proches.statut === 200 && Array.isArray(listeProches) && listeProches.length > 0,
    proches.donnees
  );
  ok(
    "les demandes sont triées par distance croissante",
    Array.isArray(listeProches) &&
      listeProches.every((i, idx) => idx === 0 || i.distance >= listeProches[idx - 1].distance),
    Array.isArray(listeProches) ? listeProches.map((i) => Math.round(i.distance)) : listeProches
  );
  ok(
    "le rayon de 10 km exclut le site à 60 km",
    Array.isArray(listeProches) && listeProches.every((i) => i.distance <= 10000),
    Array.isArray(listeProches) ? listeProches.map((i) => Math.round(i.distance)) : listeProches
  );

  const rayonInvalide = await appel("GET", "/interventions/proches?rayon=999", { token: tokenTech });
  ok("rayon invalide (999 km) rejeté -> 400", rayonInvalide.statut === 400, rayonInvalide.donnees);

  const salmaProches = await appel("GET", "/interventions/proches", { token: tokenSalma });
  ok(
    "une technicienne déjà occupée ne peut pas chercher -> 409",
    salmaProches.statut === 409,
    salmaProches.donnees
  );

  // 10. Prise en charge
  const cible = listeProches[0];
  const priseEnCharge = await appel("PATCH", `/interventions/${cible._id}/prise-en-charge`, {
    token: tokenTech,
    body: { rayon: 10 },
  });
  ok("prise en charge valide -> 200", priseEnCharge.statut === 200, priseEnCharge.donnees);
  ok(
    "la prise en charge passe en affectee et remplit le technicien",
    priseEnCharge.donnees &&
      priseEnCharge.donnees.statut === "affectee" &&
      Boolean(priseEnCharge.donnees.technicien),
    priseEnCharge.donnees
  );

  const secondePrise = await appel("PATCH", `/interventions/${listeProches[1]._id}/prise-en-charge`, {
    token: tokenTech,
    body: { rayon: 10 },
  });
  ok(
    "un technicien occupé ne peut pas prendre une 2e mission -> 409",
    secondePrise.statut === 409,
    secondePrise.donnees
  );

  // 11. Cycle de vie
  const avantDemarrage = await appel("PATCH", `/interventions/${cible._id}/statut`, {
    token: tokenTech,
    body: { statut: "terminee" },
  });
  ok(
    "clôture directe depuis affectee refusée -> 409",
    avantDemarrage.statut === 409,
    avantDemarrage.donnees
  );

  const enCours = await appel("PATCH", `/interventions/${cible._id}/statut`, {
    token: tokenTech,
    body: { statut: "en_cours" },
  });
  ok(
    "démarrage -> en_cours",
    enCours.statut === 200 && enCours.donnees.statut === "en_cours",
    enCours.donnees
  );

  const mauvaiseNote = await appel("POST", `/interventions/${cible._id}/notes`, {
    token: tokenTech,
    body: { contenu: "" },
  });
  ok("note vide refusée -> 400", mauvaiseNote.statut === 400, mauvaiseNote.donnees);

  const note = await appel("POST", `/interventions/${cible._id}/notes`, {
    token: tokenTech,
    body: { contenu: "Intervention terminée, pièce remplacée." },
  });
  ok("ajout d'une note -> 201", note.statut === 201, note.donnees);

  const cloture = await appel("PATCH", `/interventions/${cible._id}/statut`, {
    token: tokenTech,
    body: { statut: "terminee" },
  });
  ok("clôture -> terminee", cloture.statut === 200 && cloture.donnees.statut === "terminee", cloture.donnees);

  const detail = await appel("GET", `/interventions/${cible._id}`, { token: tokenAlpha });
  ok(
    "l'historique contient prise en charge, en_cours et terminee",
    detail.statut === 200 &&
      Array.isArray(detail.donnees.historique) &&
      detail.donnees.historique.some((h) => h.statut === "affectee") &&
      detail.donnees.historique.some((h) => h.statut === "en_cours") &&
      detail.donnees.historique.some((h) => h.statut === "terminee"),
    detail.donnees && detail.donnees.historique
  );

  // 12. Statistiques par secteur
  const maintenant = new Date();
  const debut = new Date(maintenant.getTime() - 3 * 24 * 60 * 60 * 1000);
  const fin = new Date(maintenant.getTime() + 24 * 60 * 60 * 1000);
  const dateDebut = debut.toISOString().slice(0, 10);
  const dateFin = fin.toISOString().slice(0, 10);

  const stats = await appel(
    "GET",
    `/statistiques/secteurs?dateDebut=${dateDebut}&dateFin=${dateFin}`,
    { token: tokenAlpha }
  );
  const lignes = stats.donnees;
  ok("GET /statistiques/secteurs -> 200", stats.statut === 200, stats.donnees);
  ok(
    "les statistiques sont agrégées par secteur",
    Array.isArray(lignes) && lignes.length > 0 && lignes.every((l) => "total" in l),
    lignes
  );

  const statsSansDates = await appel("GET", "/statistiques/secteurs", { token: tokenAlpha });
  ok("les statistiques exigent les dates -> 400", statsSansDates.statut === 400, statsSansDates.donnees);

  // 13. Rôles
  const clientProches = await appel("GET", "/interventions/proches", { token: tokenAlpha });
  ok(
    "un client ne peut pas chercher des interventions proches -> 403",
    clientProches.statut === 403,
    clientProches.donnees
  );

  console.log(`\n[smoke] Résultat : ${reussis} OK, ${echoues} échec(s)\n`);
  if (echoues > 0) process.exitCode = 1;
}

main().catch((error) => {
  console.error("[smoke] Erreur fatale :", error);
  process.exitCode = 1;
});
