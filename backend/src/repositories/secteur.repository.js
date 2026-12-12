const Secteur = require("../models/Secteur");

async function findById(id) {
  return Secteur.findById(id);
}

async function findAll({ actif } = {}) {
  const filter = {};

  if (actif !== undefined) {
    filter.actif = actif;
  }

  return Secteur.find(filter).sort({ code: 1 });
}

module.exports = { findById, findAll };
