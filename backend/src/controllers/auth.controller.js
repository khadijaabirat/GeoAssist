const authService = require("../services/auth.service");

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const result = await authService.connecterUtilisateur(email, password);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

function me(req, res) {
  const profil = authService.getProfilUtilisateur(req.user);
  res.json(profil);
}

module.exports = { login, me };
