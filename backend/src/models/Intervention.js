/**
 * Modèle Mongoose : Intervention
 * GEOAS-17 — Création du modèle Interventions
 *
 * Conforme au diagramme de classes UML (Option B) :
 * client et secteur sont récupérés via Site, pas stockés directement sur Intervention.
 * technicienId null avant prise en charge.
 */
const mongoose = require("mongoose");

const interventionSchema = new mongoose.Schema(
  {
    titre: {
      type: String,
      required: [true, "Le titre de l'intervention est requis"],
      trim: true,
      maxlength: [200, "Le titre ne peut pas dépasser 200 caractères"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [2000, "La description ne peut pas dépasser 2000 caractères"],
    },
    site: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Site",
      required: [true, "Le site est requis"],
    },
    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
        required: true,
      },
      coordinates: {
        type: [Number],
        required: true,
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
          message:
            "Les coordonnées GeoJSON doivent être [longitude, latitude] avec longitude ∈ [-180, 180] et latitude ∈ [-90, 90]",
        },
      },
    },
    statut: {
      type: String,
      enum: ["a_prendre_en_charge", "affectee", "en_cours", "terminee"],
      default: "a_prendre_en_charge",
      required: true,
    },
    technicien: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      // null avant prise en charge (selon diagramme)
    },
    dateCreation: {
      type: Date,
      default: Date.now,
    },
    dateCloture: {
      type: Date,
      default: null,
    },
    historique: [
      {
        statut: {
          type: String,
          enum: ["a_prendre_en_charge", "affectee", "en_cours", "terminee"],
          required: true,
        },
        date: {
          type: Date,
          default: Date.now,
        },
        auteur: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
      },
    ],
    notes: [
      {
        auteur: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
        contenu: {
          type: String,
          required: [true, "Le contenu de la note est requis"],
          trim: true,
          maxlength: [1000, "La note ne peut pas dépasser 1000 caractères"],
        },
        date: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

/**
 * Index géospatial 2dsphere sur la localisation pour les recherches de proximité.
 */
interventionSchema.index({ location: "2dsphere" });

/**
 * Index fréquents pour les requêtes.
 */
interventionSchema.index({ site: 1 });
interventionSchema.index({ technicien: 1 });
interventionSchema.index({ statut: 1 });

module.exports = mongoose.model("Intervention", interventionSchema);
