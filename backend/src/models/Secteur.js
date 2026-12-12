 
const mongoose = require("mongoose");

const secteurSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, "Le code du secteur est requis"],
      unique: true,
      trim: true,
      uppercase: true,
      maxlength: [20, "Le code ne peut pas dépasser 20 caractères"],
    },
    libelle: {
      type: String,
      required: [true, "Le libellé est requis"],
      trim: true,
      maxlength: [100, "Le libellé ne peut pas dépasser 100 caractères"],
    },
    actif: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);
 
module.exports = mongoose.model("Secteur", secteurSchema);
