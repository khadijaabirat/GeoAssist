const Intervention = require("../models/Intervention");
const Site = require("../models/Site");

async function create(data) {
  const intervention =await intervention.create(data);
  return intervention;
}

async function findById(id) {
  return Intervention.findById(id);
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

module.exports = { create, findById, findAll };

 