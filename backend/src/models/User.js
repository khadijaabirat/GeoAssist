 
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { champLocationGeoJSON, normaliserChampLocation } = require("../validators/geo.validator");

const userSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: [true, "Le nom est requis"],
      trim: true,
      maxlength: [100, "Le nom ne peut pas dépasser 100 caractères"],
    },
    email: {
      type: String,
      required: [true, "L'e-mail est requis"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\S+@\S+\.\S+$/,
        "L'adresse e-mail n'est pas valide",
      ],
    },
    password: {
      type: String,
      required: [true, "Le mot de passe est requis"],
      minlength: [8, "Le mot de passe doit contenir au moins 8 caractères"],
      select: false,  
    },
    role: {
      type: String,
      enum: ["client", "technicien"],
      required: [true, "Le rôle est requis (client ou technicien)"],
    },
    disponible: {
      type: Boolean,
      default: false,
    },
    missionActive: {
      type: Boolean,
      default: false,
    },
    location: champLocationGeoJSON({ coordonneesRequises: false }),
    positionUpdatedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

 
userSchema.index({ location: "2dsphere" });

// Un client n'a pas de position : le champ est supprimé s'il est incomplet.
normaliserChampLocation(userSchema);
 
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

 
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

 
userSchema.methods.toJSON = function () {
  const user = this.toObject();
  delete user.password;
  return user;
};

module.exports = mongoose.model("User", userSchema);
