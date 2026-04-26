const pool = require('../config/db');

const ProjectModel = {

  create: async ({ etudiant_id, titre, description, type_projet,
                   technologies, role_equipe, lien_github,
                   lien_youtube, resultats }) => {
    const result = await pool.query(
      `INSERT INTO projets
         (etudiant_id, titre, description, type_projet,
          technologies, role_equipe, lien_github, lien_youtube, resultats)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       RETURNING *`,
      [etudiant_id, titre, description, type_projet,
       technologies, role_equipe, lien_github, lien_youtube, resultats]
    );
    return result.rows[0];
  },

  // JOIN pour récupérer le nom du professeur validateur
  findByEtudiant: async (etudiant_id) => {
    const result = await pool.query(
      `SELECT p.*, u.nom AS validateur_nom, u.prenom AS validateur_prenom
       FROM projets p
       LEFT JOIN utilisateurs u ON p.validateur_id = u.id
       WHERE p.etudiant_id = $1
       ORDER BY p.created_at DESC`,
      [etudiant_id]
    );
    return result.rows;
  },

  // Pour les professeurs — JOIN pour avoir le nom de l'étudiant
  findEnAttente: async () => {
    const result = await pool.query(
      `SELECT p.*, u.nom AS etudiant_nom, u.prenom AS etudiant_prenom,
              u.filiere AS etudiant_filiere
       FROM projets p
       JOIN utilisateurs u ON p.etudiant_id = u.id
       WHERE p.statut = 'en_attente'
       ORDER BY p.created_at ASC`
    );
    return result.rows;
  },

  updateStatut: async (id, statut, validateur_id, appreciation) => {
    const result = await pool.query(
      `UPDATE projets
       SET statut = $1, validateur_id = $2,
           appreciation = $3, updated_at = NOW()
       WHERE id = $4 RETURNING *`,
      [statut, validateur_id, appreciation, id]
    );
    return result.rows[0];
  },

  // Pour le portfolio public — uniquement les projets validés
  findValidesParEtudiant: async (etudiant_id) => {
    const result = await pool.query(
      `SELECT * FROM projets
       WHERE etudiant_id = $1 AND statut = 'valide'
       ORDER BY created_at DESC`,
      [etudiant_id]
    );
    return result.rows;
  }
};

module.exports = ProjectModel;