const secteur = require("../models/Secteur")
async function findById(id){
    return await secteur.findById(id);
}