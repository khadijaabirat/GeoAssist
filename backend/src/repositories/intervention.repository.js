const Intervention = require("../models/Intervention");

async function create(data) {
  const intervention =await intervention.create(data);
  return intervention;
}

async function findById(id) {
  return Intervention.findById(id);
}

module.exports = { create, findById };
