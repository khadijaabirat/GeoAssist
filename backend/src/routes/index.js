const router = require("express").Router();
const mongoose = require("mongoose");

const DB_STATES = ["disconnected", "connected", "connecting", "disconnecting"];

router.get("/", (req, res) => {
  res.json({
    name: "GeoAssist API",
    version: "1.0.0",
    status: "ok",
    endpoints: {
      auth: ["POST /api/auth/login", "GET /api/auth/me"],
      secteurs: ["GET /api/secteurs"],
      sites: ["GET /api/sites", "POST /api/sites", "PATCH /api/sites/:id"],
      interventions: [
        "GET /api/interventions",
        "POST /api/interventions",
        "GET /api/interventions/proches",
        "GET /api/interventions/:id",
        "PATCH /api/interventions/:id/prise-en-charge",
        "PATCH /api/interventions/:id/statut",
        "POST /api/interventions/:id/notes",
      ],
      techniciens: [
        "PATCH /api/techniciens/me/position",
        "PATCH /api/techniciens/me/disponibilite",
      ],
      statistiques: ["GET /api/statistiques/secteurs"],
    },
  });
});

router.get("/health", (req, res) => {
  res.json({
    status: "ok",
    database: DB_STATES[mongoose.connection.readyState] || "unknown",
    uptime: Math.round(process.uptime()),
  });
});

router.use("/auth", require("./auth.routes"));
router.use("/secteurs", require("./secteur.routes"));
router.use("/sites", require("./site.routes"));
router.use("/interventions", require("./intervention.routes"));
router.use("/techniciens", require("./technicien.routes"));
router.use("/statistiques", require("./statistique.routes"));

module.exports = router;
