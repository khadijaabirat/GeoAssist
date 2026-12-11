const mongoose = require("mongoose");

const app = require("./app");
const env = require("./config/env");
const { connectDB } = require("./config/db");

async function startServer() {
  try {
    await connectDB();

    const server = app.listen(env.port, () => {
      console.log(`[api] GeoAssist démarré sur http://localhost:${env.port} (${env.nodeEnv})`);
    });

    const shutdown = (signal) => {
      console.log(`[api] ${signal} reçu, arrêt du serveur...`);
      server.close(async () => {
        await mongoose.connection.close();
        process.exit(0);
      });
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
  } catch (error) {
    console.error("[api] Échec du démarrage :", error);
    process.exit(1);
  }
}

startServer();
