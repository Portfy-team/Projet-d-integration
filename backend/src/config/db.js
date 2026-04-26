const { Pool } = require('pg');

// Pool = connexions réutilisables vers PostgreSQL
// Plus performant qu'ouvrir/fermer une connexion à chaque requête
const pool = new Pool({
  // DATABASE_URL vient du docker-compose via les variables d'environnement
  // Format : postgresql://user:password@host:port/database
  // "db" = nom du service dans docker-compose
  // Docker résout "db" automatiquement vers l'IP du conteneur PostgreSQL
  connectionString: process.env.DATABASE_URL,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000
});

// Test de connexion au démarrage
pool.connect((err, client, release) => {
  if (err) {
    console.error('Erreur connexion PostgreSQL :', err.message);
    return;
  }
  console.log('PostgreSQL connecté avec succès');
  release();
});

// Importé dans tous les fichiers models/
module.exports = pool;