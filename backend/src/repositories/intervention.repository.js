const Intervention = require("../models/Intervention");
const Site = require("../models/Site");

async function create(data) {
  const intervention =await intervention.create(data);
  return intervention;
}

async function findById(id) {
  return await Intervention.findById(id)
    .populate("site", "nom adresse")
    .populate("technicien", "nom email");
}
async function findOne(id){
  return await interventionRepository.findOne({
    technicien: id,
    statut: { $in: ["affectee", "en_cours"] }
  });
}
 
async function findAll(filter = {}) {
  const { client, secteur, ...restFilter } = filter;

  let siteIds = null;

  if (client) {
    const sites = await Site.find({ client }, "_id");
    siteIds = sites.map((s) => s._id);
  }

  if (secteur) {
    const sitesSecteur = await Site.find({ secteur }, "_id");
    const secteurSiteIds = sitesSecteur.map((s) => s._id.toString());

    siteIds = siteIds ? siteIds.filter((id) => secteurSiteIds.includes(id.toString())) : secteurSiteIds.map((s) => s._id);
  }

  const query = Intervention.find(restFilter);

  if (siteIds) {
    query.where("site").in(siteIds);
  }

  return query
    .populate("site", "nom adresse")
    .populate("technicien", "nom email")
    .sort({ createdAt: -1 });
}
 
async function findProches(longitude, latitude, distanceMax = 50000) {
  const result = await Intervention.aggregate([
    {
      $geoNear: {
        near: { type: "Point", coordinates: [longitude, latitude] },
        distanceField: "distance",
        maxDistance: distanceMax,
        spherical: true,
        query: {
          statut: "a_prendre_en_charge",
          technicien: null
        }
      }
    },
    {
      $limit: 5
    },
    {
      $lookup: {
        from: "sites",
        localField: "site",
        foreignField: "_id",
        as: "siteInfo"
      }
    },
    {
      $unwind: { path: "$siteInfo", preserveNullAndEmptyArrays: true }
    },
    {
      $project: {
        _id: 1,
        titre: 1,
        description: 1,
        statut: 1,
        dateCreation: 1,
        distance: {  $divide: ["$distance", 1000]},
        site: { _id: "$siteInfo._id", nom: "$siteInfo.nom", adresse: "$siteInfo.adresse",secteur: "$siteInfo.secteur"},
        location: 1
      }
    }
  ]);

  return result;
}
 
async function prendreEnCharge(interventionId, technicienId) {
 
  return Intervention.findOneAndUpdate(
    {  _id: interventionId,
      statut: "a_prendre_en_charge",
      technicien: null
    },
    {
      $set: {
        technicien: technicienId,
        statut: "affectee"
      },
      $push: {
        historique: {
          statut: "affectee",
          date: new Date(),
          auteur: technicienId
        }
      }
    },
    { new: true, runValidators: true }
  )
    .populate("site", "nom adresse")
    .populate("technicien", "nom email");
}
async function hasActiveMission(technicienId) {
  return Intervention.exists({
    technicien: technicienId,
    statut: {
      $in: ["affectee", "en_cours"]
    }
  });
}
 
async function changerStatut(interventionId, technicienId, nouveauStatut) {
  const filtre = {
    _id: interventionId,
    technicien: technicienId
  };

   if (nouveauStatut === "en_cours") {
    filtre.statut = "affectee";
  } else if (nouveauStatut === "terminee") {
    filtre.statut = "en_cours";
  }

  const update = {
    $set: {
      statut: nouveauStatut
    },
    $push: {
      historique: {
        statut: nouveauStatut,
        date: new Date(),
        auteur: technicienId
      }
    }
  };

  if (nouveauStatut === "terminee") {
    update.$set.dateCloture = new Date();
  }

  return Intervention.findOneAndUpdate(filtre,update,
    { new: true, runValidators: true }
  ) .populate("site", "nom adresse")
    .populate("technicien", "nom email");
}
 


async function ajouterNote(interventionId, note) {
  return Intervention.findOneAndUpdate(
    { _id: interventionId },
    { $push: { notes: note } },
    { new: true, runValidators: true }
  ).populate("site", "nom adresse").populate("technicien", "nom email");
}

module.exports = { create, findById, findAll,findProches, findOne ,prendreEnCharge,hasActiveMission,changerStatut,ajouterNote};

 