// Uniquement des requêtes SQL — aucune logique métier ici
const pool = require('../config/db');

const UserModel = {

  // Pour la connexion et vérification des doublons
  findByEmail: async (email) => {
    const result = await pool.query(
      'SELECT * FROM utilisateurs WHERE email = $1',
      [email]  // $1 = paramètre sécurisé anti-injection SQL
    );
    return result.rows[0] || null;
  },

  // Sans le mot de passe pour la sécurité
  findById: async (id) => {
    const result = await pool.query(
      `SELECT id, nom, prenom, email, role, filiere, niveau,
              github_username, photo_url, bio, est_valide, created_at
       FROM utilisateurs WHERE id = $1`,
      [id]
    );
    return result.rows[0] || null;
  },

  // RETURNING retourne l'utilisateur créé avec son ID généré
  create: async ({ nom, prenom, email, mot_de_passe, role, filiere, niveau }) => {
    const result = await pool.query(
      `INSERT INTO utilisateurs
         (nom, prenom, email, mot_de_passe, role, filiere, niveau)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, nom, prenom, email, role, filiere, niveau, created_at`,
      [nom, prenom, email, mot_de_passe, role, filiere, niveau]
    );
    return result.rows[0];
  },

  updateProfil: async (id, { filiere, niveau, github_username, bio, photo_url }) => {
    const result = await pool.query(
      `UPDATE utilisateurs
       SET filiere = $1, niveau = $2, github_username = $3,
           bio = $4, photo_url = $5, updated_at = NOW()
       WHERE id = $6
       RETURNING id, nom, prenom, email, role, filiere,
                 niveau, github_username, bio, photo_url`,
      [filiere, niveau, github_username, bio, photo_url, id]
    );
    return result.rows[0];
  },

  // Valider le compte d'un professionnel (par l'admin)
  validerCompte: async (id) => {
    const result = await pool.query(
      `UPDATE utilisateurs SET est_valide = TRUE, updated_at = NOW()
       WHERE id = $1 RETURNING *`,
      [id]
    );
    return result.rows[0];
  },

  // Pour le dashboard admin
  findAll: async () => {
    const result = await pool.query(
      `SELECT id, nom, prenom, email, role, est_valide, created_at
       FROM utilisateurs ORDER BY created_at DESC`
    );
    return result.rows;
  }
};

module.exports = UserModel;