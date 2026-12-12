const User = require("../models/User");

async function updatePosition(technicienId, location) {
  return User.findByIdAndUpdate(
    technicienId,
    { location, positionUpdatedAt: new Date() },
    { new: true, runValidators: true }
  ).select("-password");
}

async function updateDisponibilite(technicienId, disponible) {
  return User.findByIdAndUpdate(
    technicienId,
    { disponible },
    { new: true }
  ).select("-password");
}

/**
 * Verrou atomique garantissant qu'un technicien ne peut avoir qu'une seule
 * mission active, même en cas de prises en charge concurrentes.
 */
async function acquerirVerrouMission(technicienId) {
  return User.findOneAndUpdate(
    { _id: technicienId, role: "technicien", missionActive: false },
    { missionActive: true },
    { new: true }
  ).select("-password");
}

async function libererVerrouMission(technicienId) {
  return User.findByIdAndUpdate(
    technicienId,
    { missionActive: false },
    { new: true }
  ).select("-password");
}

module.exports = {
  updatePosition,
  updateDisponibilite,
  acquerirVerrouMission,
  libererVerrouMission,
};
