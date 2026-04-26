const express        = require('express');
const router         = express.Router();
const AuthController = require('../controllers/auth.controller');
const { verifierToken } = require('../middleware/auth.middleware');

// Routes publiques — pas de token requis
router.post('/register', AuthController.inscription);
router.post('/login',    AuthController.connexion);

// Routes protégées — verifierToken s'exécute avant le controller
// Si token invalide → 401, le controller n'est jamais appelé
router.get('/profile',   verifierToken, AuthController.getProfil);
router.put('/profile',   verifierToken, AuthController.updateProfil);

module.exports = router;