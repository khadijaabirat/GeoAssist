const Intervention = require("../models/Intervention");
const Site = require("../models/Site");
 
async function getStatsParSecteur(clientId, dateDebut, dateFin) {

   const sites = await Site.find(
    { client: clientId },
    "_id"
  );

  const siteIds = sites.map(site => site._id);

   return Intervention.aggregate([

     {
      $match: {
        site: { $in: siteIds },
        dateCreation: {
          $gte: dateDebut,
          $lte: dateFin
        }
      }
    },

     {
      $lookup: {
        from: "sites",
        localField: "site",
        foreignField: "_id",
        as: "siteInfo"
      }
    },

    { $unwind: "$siteInfo" },

     {
      $group: {
        _id: "$siteInfo.secteur",

        total: {
          $sum: 1
        },

        terminees: {
          $sum: {
            $cond: [
              { $eq: ["$statut", "terminee"] },
              1,
              0
            ]
          }
        },

        delaiMoyen: {
          $avg: {
            $cond: [
              {
                $and: [
                  { $eq: ["$statut", "terminee"] },
                  { $ne: ["$dateCloture", null] }
                ]
              },
              {
                $divide: [
                  { $subtract: ["$dateCloture", "$dateCreation"] },
                  60000
                ]
              },
              null
            ]
          }
        }
      }
    },

     {
      $lookup: {
        from: "secteurs",
        localField: "_id",
        foreignField: "_id",
        as: "secteurInfo"
      }
    },

    {
      $unwind: {
        path: "$secteurInfo",
        preserveNullAndEmptyArrays: true
      }
    },

     {
      $project: {
        _id: 0,
        secteur: "$secteurInfo.libelle",
        total: 1,
        terminees: 1,
        delaiMoyen: 1
      }
    }

  ]);
}

module.exports = { getStatsParSecteur };