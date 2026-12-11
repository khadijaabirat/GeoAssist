const mongoose = require("mongoose");
const Intervention = require("../models/Intervention");

async function create(data) {
  return Intervention.create(data);
}

async function findById(id) {
  return Intervention.findById(id)
    .populate("site", "nom adresse")
    .populate("client", "nom email")
    .populate("secteur", "code libelle actif")
    .populate("technicien", "nom email")
    .populate("historique.auteur", "nom email role")
    .populate("notes.auteur", "nom email role");
}

async function findByIdRaw(id) {
  return Intervention.findById(id);
}

async function findAll(filter = {}) {
  const { client, secteur, ...restFilter } = filter;

  const query = { ...restFilter };
  if (client) query.client = client;
  if (secteur) query.secteur = secteur;

  return Intervention.find(query)
    .populate("site", "nom adresse")
    .populate("client", "nom email")
    .populate("secteur", "code libelle")
    .populate("technicien", "nom email")
    .sort({ dateCreation: -1, createdAt: -1 });
}

async function findProches(longitude, latitude, distanceMax = 50000) {
  return Intervention.aggregate([
    {
      $geoNear: {
        near: { type: "Point", coordinates: [longitude, latitude] },
        distanceField: "distance",
        maxDistance: distanceMax,
        spherical: true,
        query: {
          statut: "a_prendre_en_charge",
          technicien: null,
        },
      },
    },
    { $limit: 5 },
    {
      $lookup: {
        from: "sites",
        localField: "site",
        foreignField: "_id",
        as: "siteInfo",
      },
    },
    {
      $unwind: {
        path: "$siteInfo",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $lookup: {
        from: "secteurs",
        localField: "secteur",
        foreignField: "_id",
        as: "secteurInfo",
      },
    },
    {
      $unwind: {
        path: "$secteurInfo",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $project: {
        _id: 1,
        titre: 1,
        description: 1,
        statut: 1,
        dateCreation: 1,
        distance: { $divide: ["$distance", 1000] },
        site: {
          _id: "$siteInfo._id",
          nom: "$siteInfo.nom",
          adresse: "$siteInfo.adresse",
        },
        secteur: {
          _id: "$secteurInfo._id",
          code: "$secteurInfo.code",
          libelle: "$secteurInfo.libelle",
        },
        location: 1,
      },
    },
  ]);
}

async function estDansRayon(interventionId, longitude, latitude, distanceMax) {
  if (!mongoose.isValidObjectId(interventionId)) {
    return false;
  }

  const result = await Intervention.aggregate([
    {
      $geoNear: {
        near: { type: "Point", coordinates: [longitude, latitude] },
        distanceField: "distance",
        maxDistance: distanceMax,
        spherical: true,
        query: {
          _id: new mongoose.Types.ObjectId(interventionId),
          statut: "a_prendre_en_charge",
          technicien: null,
        },
      },
    },
    { $limit: 1 },
    { $project: { _id: 1, distance: 1 } },
  ]);

  return result.length > 0;
}

async function prendreEnCharge(interventionId, technicienId) {
  return Intervention.findOneAndUpdate(
    {
      _id: interventionId,
      statut: "a_prendre_en_charge",
      technicien: null,
    },
    {
      $set: {
        technicien: technicienId,
        statut: "affectee",
      },
      $push: {
        historique: {
          statut: "affectee",
          date: new Date(),
          auteur: technicienId,
        },
      },
    },
    { new: true, runValidators: true }
  )
    .populate("site", "nom adresse")
    .populate("secteur", "code libelle")
    .populate("technicien", "nom email");
}

async function hasActiveMission(technicienId) {
  return Intervention.exists({
    technicien: technicienId,
    statut: { $in: ["affectee", "en_cours"] },
  });
}

async function changerStatut(interventionId, technicienId, nouveauStatut) {
  const filtre = {
    _id: interventionId,
    technicien: technicienId,
  };

  if (nouveauStatut === "en_cours") {
    filtre.statut = "affectee";
  } else if (nouveauStatut === "terminee") {
    filtre.statut = "en_cours";
  }

  const update = {
    $set: { statut: nouveauStatut },
    $push: {
      historique: {
        statut: nouveauStatut,
        date: new Date(),
        auteur: technicienId,
      },
    },
  };

  if (nouveauStatut === "terminee") {
    update.$set.dateCloture = new Date();
  }

  return Intervention.findOneAndUpdate(filtre, update, {
    new: true,
    runValidators: true,
  })
    .populate("site", "nom adresse")
    .populate("secteur", "code libelle")
    .populate("technicien", "nom email");
}

async function ajouterNote(interventionId, note) {
  return Intervention.findOneAndUpdate(
    { _id: interventionId },
    { $push: { notes: note } },
    { new: true, runValidators: true }
  )
    .populate("site", "nom adresse")
    .populate("secteur", "code libelle")
    .populate("technicien", "nom email")
    .populate("notes.auteur", "nom email role");
}

module.exports = {
  create,
  findById,
  findByIdRaw,
  findAll,
  findProches,
  estDansRayon,
  prendreEnCharge,
  hasActiveMission,
  changerStatut,
  ajouterNote,
};
