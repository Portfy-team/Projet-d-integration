// Centraliseur de routes
// server.js n'importe que ce fichier
// Résultat final : /api/auth/... et /api/projects/...
const express = require('express');
const router  = express.Router();

const authRoutes    = require('./auth.routes');
const projectRoutes = require('./project.routes');

router.use('/auth',     authRoutes);
router.use('/projects', projectRoutes);

module.exports = router;
