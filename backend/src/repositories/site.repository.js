 const Site = require("../models/Site");
 
async function findById(siteId) {
  return Site.findById(siteId);
}
 
async function findByClient(clientId) {
  return Site.find({ client: clientId }).sort({ createdAt: -1 });
}
 
async function create(data) {
  const site = new Site(data);
  await site.save();
  return site;
}
 
async function update(siteId, updates) {
  return Site.findByIdAndUpdate(siteId, updates, { 
    new: true, runValidators: true });
}

module.exports = { findById, findByClient, create, update };
