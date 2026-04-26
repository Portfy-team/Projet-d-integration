// Charge le .env en premier — avant tout import
require('dotenv').config();

const express = require('express');
const cors    = require('cors');

const routes        = require('./src/routes/index');
const errorMiddleware = require('./src/middleware/error.middleware');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── MIDDLEWARES GLOBAUX ──────────────────────────
// S'exécutent sur toutes les requêtes

// Autorise les requêtes venant du frontend (cross-origin)
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:80',
  credentials: true
}));

// Permet de lire le JSON dans req.body
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── ROUTE SANTÉ ─────────────────────────────────
// Docker l'utilise pour vérifier que l'API répond
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    app: 'Portfy API',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// ── ROUTES PRINCIPALES ───────────────────────────
// Toutes les routes passent par routes/index.js
// → /api/auth/...     (authentification)
// → /api/projects/... (projets)
app.use('/api', routes);

// ── GESTION DES ERREURS ─────────────────────────
// DOIT être le dernier middleware
app.use(errorMiddleware);

app.listen(PORT, () => {
  console.log(`Portfy API démarrée sur le port ${PORT}`);
  console.log(`Environnement : ${process.env.NODE_ENV}`);
});