// Le controller fait uniquement 3 choses :
// 1. Extraire les données de req
// 2. Appeler le service
// 3. Renvoyer la réponse JSON
const AuthService = require('../services/auth.service');
const { successResponse } = require('../utils/response.utils');

const AuthController = {

  inscription: async (req, res, next) => {
    try {
      const utilisateur = await AuthService.inscription(req.body);
      return successResponse(res, 201, 'Compte créé avec succès', { utilisateur });
    } catch (err) { next(err); }
  },

  connexion: async (req, res, next) => {
    try {
      const { email, mot_de_passe } = req.body;
      const data = await AuthService.connexion(email, mot_de_passe);
      return successResponse(res, 200, 'Connexion réussie', data);
    } catch (err) { next(err); }
  },

  getProfil: async (req, res, next) => {
    try {
      // req.user est injecté par auth.middleware.js après vérification du token
      const utilisateur = await AuthService.getProfil(req.user.id);
      return successResponse(res, 200, 'Profil récupéré', { utilisateur });
    } catch (err) { next(err); }
  },

  updateProfil: async (req, res, next) => {
    try {
      const utilisateur = await AuthService.updateProfil(req.user.id, req.body);
      return successResponse(res, 200, 'Profil mis à jour', { utilisateur });
    } catch (err) { next(err); }
  }
};

module.exports = AuthController;