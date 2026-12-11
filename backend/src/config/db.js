const mongoose = require("mongoose");
const env = require("./env");
 
async function connectDB() {
  if (!env.mongoUri) {
    console.warn("[db] MONGO_URI absent : connexion MongoDB ignorée.");
    return null;
  }

  mongoose.set("strictQuery", true);
  await mongoose.connect(env.mongoUri);
  console.log(`[db] MongoDB connecté (base : ${mongoose.connection.name})`);
  return mongoose.connection;
}

module.exports = { connectDB };
