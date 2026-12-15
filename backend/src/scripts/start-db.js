/**
 * Démarre un serveur MongoDB local pour le développement.
 *
 * Usage :
 *   npm run db
 *
 * Le chemin de `mongod` peut être fourni via la variable MONGOD_BIN.
 * Sinon le script cherche dans les emplacements habituels :
 *   - %USERPROFILE%\mongodb\bin\mongod.exe          (archive ZIP)
 *   - %ProgramFiles%\MongoDB\Server\<version>\bin   (installateur MSI)
 *
 * Les données sont stockées hors du projet (pour ne pas synchroniser la base
 * avec OneDrive/Git) dans %LOCALAPPDATA%\GeoAssist\mongodb-data.
 */
const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.MONGO_PORT || 27017);
const DATA_DIR =
  process.env.MONGO_DATA_DIR ||
  path.join(
    process.env.LOCALAPPDATA || process.env.HOME || ".",
    "GeoAssist",
    "mongodb-data"
  );

function chercherDansDossier(dossier) {
  try {
    const candidats = fs
      .readdirSync(dossier, { withFileTypes: true })
      .filter((entree) => entree.isDirectory())
      .map((entree) => path.join(dossier, entree.name, "bin", "mongod.exe"))
      .sort()
      .reverse();

    return candidats.find((candidat) => fs.existsSync(candidat)) || null;
  } catch (_error) {
    return null;
  }
}

function trouverMongod() {
  const candidats = [
    process.env.MONGOD_BIN,
    path.join(process.env.USERPROFILE || "", "mongodb", "bin", "mongod.exe"),
    path.join(process.env.USERPROFILE || "", "mongodb", "bin", "mongod"),
    "/usr/bin/mongod",
    "/usr/local/bin/mongod",
    "/opt/homebrew/bin/mongod",
    chercherDansDossier(
      path.join(process.env.ProgramFiles || "C:\\Program Files", "MongoDB", "Server")
    ),
  ].filter(Boolean);

  return candidats.find((candidat) => fs.existsSync(candidat)) || null;
}

const mongod = trouverMongod();

if (!mongod) {
  console.error(
    [
      "[db] mongod introuvable.",
      "",
      "Options :",
      "  1. Installer MongoDB Community Server :",
      "     https://www.mongodb.com/try/download/community",
      "",
      "  2. Télécharger l'archive ZIP et la décompresser dans %USERPROFILE%\\mongodb",
      "     https://www.mongodb.com/try/download/community (onglet « Archive »)",
      "",
      "  3. Définir MONGOD_BIN vers un mongod.exe existant :",
      "     $env:MONGOD_BIN = 'C:\\chemin\\vers\\mongod.exe'; npm run db",
      "",
      "  4. Utiliser MongoDB Atlas : renseigner MONGO_URI dans backend/.env",
      "     (aucun serveur local n'est alors nécessaire).",
    ].join("\n")
  );
  process.exit(1);
}

fs.mkdirSync(DATA_DIR, { recursive: true });

console.log(`[db] mongod   : ${mongod}`);
console.log(`[db] données  : ${DATA_DIR}`);
console.log(`[db] adresse  : mongodb://127.0.0.1:${PORT}/geoassist`);
console.log("[db] Ctrl+C pour arrêter.");

const enfant = spawn(
  mongod,
  [
    "--dbpath",
    DATA_DIR,
    "--port",
    String(PORT),
    "--bind_ip",
    "127.0.0.1",
  ],
  { stdio: "inherit" }
);

enfant.on("error", (error) => {
  console.error("[db] Impossible de démarrer mongod :", error.message);
  process.exit(1);
});

enfant.on("exit", (code) => {
  process.exit(code === null ? 0 : code);
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    enfant.kill(signal);
  });
}
