const User = require("../models/User");
 
async function updatePosition(technicienId, location) {
  return User.findByIdAndUpdate(technicienId,{ location, positionUpdatedAt: new Date()},
    { new: true, runValidators: true }).select("-password");
}
 
async function updateDisponibilite(technicienId, disponible) {
  return User.findByIdAndUpdate( technicienId, { disponible }, { new: true } ).select("-password");
}

module.exports = { updatePosition, updateDisponibilite };
