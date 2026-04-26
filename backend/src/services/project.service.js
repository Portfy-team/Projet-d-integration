const ProjectModel = require('../models/project.model');
const pool = require('../config/db');

const ProjectService = {

  creer: async (etudiant_id, data) => {
    return await ProjectModel.create({ etudiant_id, ...data });
  },

  getMesProjets: async (etudiant_id) => {
    return await ProjectModel.findByEtudiant(etudiant_id);
  },

  getProjetsEnAttente: async () => {
    return await ProjectModel.findEnAttente();
  },

  valider: async (projet_id, validateur_id, statut, appreciation) => {

    const statutsValides = ['valide', 'refuse', 'correction_demandee'];
    if (!statutsValides.includes(statut)) {
      const err = new Error('Statut invalide');
      err.status = 400;
      throw err;
    }

    const projet = await ProjectModel.updateStatut(
      projet_id, statut, validateur_id, appreciation
    );

    if (!projet) {
      const err = new Error('Projet non trouvé');
      err.status = 404;
      throw err;
    }

    // Enregistrer dans l'historique
    await pool.query(
      `INSERT INTO historique_validations
         (validateur_id, entite_type, entite_id, action, commentaire)
       VALUES ($1, 'projet', $2, $3, $4)`,
      [validateur_id, projet_id, statut, appreciation]
    );

    // Vérifier si l'étudiant mérite de nouveaux badges
    await ProjectService.verifierBadges(projet.etudiant_id);

    return projet;
  },

  // Attribution automatique des badges après chaque validation
  verifierBadges: async (etudiant_id) => {

    const result = await pool.query(
      `SELECT technologies, type_projet FROM projets
       WHERE etudiant_id = $1 AND statut = 'valide'`,
      [etudiant_id]
    );

    const projets  = result.rows;
    const nbProjets = projets.length;
    const techs    = projets.flatMap(p => p.technologies || []).map(t => t.toLowerCase());

    const techsWeb   = ['html','css','javascript','vue','react','node','php','laravel'];
    const techsDevOps = ['docker','kubernetes','ansible','terraform','jenkins','github actions'];

    const estWebDev  = nbProjets >= 3 && techs.some(t => techsWeb.includes(t));
    const estDevOps  = techs.some(t => techsDevOps.includes(t));
    const aHackathon = projets.some(p => p.type_projet === 'hackathon');

    const badgesAAttribuer = [];
    if (estWebDev)   badgesAAttribuer.push('Web Developer');
    if (estDevOps)   badgesAAttribuer.push('DevOps Explorer');
    if (aHackathon)  badgesAAttribuer.push('Hackathon Participant');

    for (const nomBadge of badgesAAttribuer) {
      const badge = await pool.query('SELECT id FROM badges WHERE nom = $1', [nomBadge]);
      if (badge.rows[0]) {
        // ON CONFLICT DO NOTHING : pas de doublon de badge
        await pool.query(
          `INSERT INTO badges_etudiants (etudiant_id, badge_id)
           VALUES ($1, $2) ON CONFLICT DO NOTHING`,
          [etudiant_id, badge.rows[0].id]
        );
      }
    }
  },

  // Pour la page portfolio publique
  getPortfolioPublic: async (etudiant_id) => {
    const projets = await ProjectModel.findValidesParEtudiant(etudiant_id);
    const badges  = await pool.query(
      `SELECT b.nom, b.description, b.icone, be.date_attribution
       FROM badges_etudiants be
       JOIN badges b ON be.badge_id = b.id
       WHERE be.etudiant_id = $1`,
      [etudiant_id]
    );
    return { projets, badges: badges.rows };
  }
};

module.exports = ProjectService;