
const mongoose = require("mongoose");

const siteSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: [true, "Le nom du site est requis"],
      trim: true,
      maxlength: [150, "Le nom ne peut pas dépasser 150 caractères"],
    },
    adresse: {
      type: String,
      required: [true, "L'adresse est requise"],
      trim: true,
      maxlength: [255, "L'adresse ne peut pas dépasser 255 caractères"],
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Le client est requis"],
    },
    secteur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Secteur",
      required: [true, "Le secteur est requis"],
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
          message:
            "Les coordonnées GeoJSON doivent être [longitude, latitude] avec longitude ∈ [-180, 180] et latitude ∈ [-90, 90]",
        },
      },
    },
  },
  {
    timestamps: true,
  }
);
 
siteSchema.index({ location: "2dsphere" });
siteSchema.index({ client: 1 });
siteSchema.index({ secteur: 1 });

module.exports = mongoose.model("Site", siteSchema);
