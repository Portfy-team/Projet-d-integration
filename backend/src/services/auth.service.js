// Toute la logique d'authentification
// Utilise UserModel pour la BDD — ne connaît pas req/res
const bcrypt = require('bcryptjs');
const jwt    = require('jsonwebtoken');
const UserModel = require('../models/user.model');

const AuthService = {

  inscription: async ({ nom, prenom, email, mot_de_passe, role, filiere, niveau }) => {

    // 1. Email déjà utilisé ?
    const existant = await UserModel.findByEmail(email);
    if (existant) {
      const err = new Error('Cet email est déjà utilisé');
      err.status = 409;
      throw err;
    }

    // 2. L'admin ne peut pas s'inscrire via l'API publique
    if (!['etudiant','professeur','professionnel'].includes(role)) {
      const err = new Error('Rôle non autorisé');
      err.status = 403;
      throw err;
    }

    // 3. Hasher le mot de passe — jamais stocker en clair
    const motDePasseHashe = await bcrypt.hash(mot_de_passe, 12);

    // 4. Créer en BDD
    return await UserModel.create({
      nom, prenom, email,
      mot_de_passe: motDePasseHashe,
      role, filiere, niveau
    });
  },

  connexion: async (email, mot_de_passe) => {

    // 1. Chercher l'utilisateur
    const utilisateur = await UserModel.findByEmail(email);
    if (!utilisateur) {
      // Message vague intentionnellement pour la sécurité
      const err = new Error('Email ou mot de passe incorrect');
      err.status = 401;
      throw err;
    }

    // 2. Comparer le mot de passe avec le hash
    const valide = await bcrypt.compare(mot_de_passe, utilisateur.mot_de_passe);
    if (!valide) {
      const err = new Error('Email ou mot de passe incorrect');
      err.status = 401;
      throw err;
    }

    // 3. Compte professionnel non encore validé par l'admin
    if (utilisateur.role === 'professionnel' && !utilisateur.est_valide) {
      const err = new Error('Compte en attente de validation par l\'administrateur');
      err.status = 403;
      throw err;
    }

    // 4. Générer le token JWT
    const token = jwt.sign(
      { id: utilisateur.id, email: utilisateur.email, role: utilisateur.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    // 5. Retourner sans le mot de passe
    const { mot_de_passe: _, ...userSansPassword } = utilisateur;
    return { token, utilisateur: userSansPassword };
  },

  getProfil: async (userId) => {
    const utilisateur = await UserModel.findById(userId);
    if (!utilisateur) {
      const err = new Error('Utilisateur non trouvé');
      err.status = 404;
      throw err;
    }
    return utilisateur;
  },

  updateProfil: async (userId, data) => {
    return await UserModel.updateProfil(userId, data);
  }
};

module.exports = AuthService;