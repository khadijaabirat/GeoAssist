const siteService = require("../services/site.service");

async function getSites(req, res, next) {
  try {
    const sites = await siteService.getSitesParClient(req.user._id);
    res.json(sites);
  } catch (err) {
    next(err);
  }
}

module.exports = { getSites };
