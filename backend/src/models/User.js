/**
 * Modèle Mongoose : User (client ou technicien)
 * GEOAS-15 — Création du modèle Users
 *
 * Champs :
 * - nom : nom de l'utilisateur
 * - email : e-mail unique, normalisé (lowercase + trim)
 * - password : mot de passe haché (bcrypt)
 * - role : 'client' | 'technicien'
 * - disponible : disponibilité du technicien (défaut false)
 * - location : GeoJSON Point [longitude, latitude]
 * - positionUpdatedAt : horodatage de la dernière mise à jour de position
 */
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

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
      select: false, // ne pas renvoyer le mot de passe par défaut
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
    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        type: [Number],
        validate: {
          validator: function (v) {
            return (
              Array.isArray(v) &&
              v.length === 2 &&
              v[0] >= -180 &&
              v[0] <= 180 &&
              v[1] >= -90 &&
              v[1] <= 90
            );
          },
          message: "Les coordonnées GeoJSON doivent être [longitude, latitude] avec longitude ∈ [-180, 180] et latitude ∈ [-90, 90]",
        },
      },
    },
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

/**
 * Index géospatial 2dsphere sur location (requis pour les recherches de proximité).
 * Sera aussi utilisé par le modèle Interventions (GEOAS-17).
 */
userSchema.index({ location: "2dsphere" });

/**
 * Hash du mot de passe avant sauvegarde si modifié.
 */
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

/**
 * Compare un mot de passe candidat avec le hash stocké.
 * @param {string} candidatePassword
 * @returns {Promise<boolean>}
 */
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

/**
 * Omet le mot de passe de la sérialisation JSON.
 */
userSchema.methods.toJSON = function () {
  const user = this.toObject();
  delete user.password;
  return user;
};

module.exports = mongoose.model("User", userSchema);
