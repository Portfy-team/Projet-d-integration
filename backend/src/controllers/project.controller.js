const ProjectService = require('../services/project.service');
const { successResponse } = require('../utils/response.utils');

const ProjectController = {

  creer: async (req, res, next) => {
    try {
      // req.user.id = étudiant connecté (vient du token JWT décodé)
      const projet = await ProjectService.creer(req.user.id, req.body);
      return successResponse(res, 201, 'Projet créé', { projet });
    } catch (err) { next(err); }
  },

  getMesProjets: async (req, res, next) => {
    try {
      const projets = await ProjectService.getMesProjets(req.user.id);
      return successResponse(res, 200, 'Projets récupérés', { projets });
    } catch (err) { next(err); }
  },

  getProjetsEnAttente: async (req, res, next) => {
    try {
      const projets = await ProjectService.getProjetsEnAttente();
      return successResponse(res, 200, 'Projets en attente', { projets });
    } catch (err) { next(err); }
  },

  valider: async (req, res, next) => {
    try {
      const { id } = req.params;    // ID du projet dans l'URL
      const { statut, appreciation } = req.body;
      const projet = await ProjectService.valider(id, req.user.id, statut, appreciation);
      return successResponse(res, 200, `Projet ${statut}`, { projet });
    } catch (err) { next(err); }
  },

  getPortfolioPublic: async (req, res, next) => {
    try {
      // req.params.etudiant_id vient de l'URL /portfolio/:etudiant_id
      const data = await ProjectService.getPortfolioPublic(req.params.etudiant_id);
      return successResponse(res, 200, 'Portfolio récupéré', data);
    } catch (err) { next(err); }
  }
};

module.exports = ProjectController;