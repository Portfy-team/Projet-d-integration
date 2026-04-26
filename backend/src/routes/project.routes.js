const express           = require('express');
const router            = express.Router();
const ProjectController = require('../controllers/project.controller');
const { verifierToken, verifierRole } = require('../middleware/auth.middleware');

// Créer un projet — étudiant uniquement
router.post('/',
  verifierToken,
  verifierRole('etudiant'),
  ProjectController.creer
);

// Voir ses projets — tout utilisateur connecté
router.get('/mes-projets',
  verifierToken,
  ProjectController.getMesProjets
);

// Projets à valider — professeur uniquement
router.get('/en-attente',
  verifierToken,
  verifierRole('professeur'),
  ProjectController.getProjetsEnAttente
);

// Valider/refuser — professeur uniquement
router.put('/:id/valider',
  verifierToken,
  verifierRole('professeur'),
  ProjectController.valider
);

// Portfolio public — aucun token requis (accessible aux recruteurs)
router.get('/portfolio/:etudiant_id',
  ProjectController.getPortfolioPublic
);

module.exports = router;