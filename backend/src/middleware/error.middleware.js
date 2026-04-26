// Intercepte toutes les erreurs envoyées via next(err) dans les controllers
// DOIT être le dernier middleware dans server.js
const errorMiddleware = (err, req, res, next) => {

  console.error(`[ERREUR] ${err.message}`);

  // Contrainte UNIQUE violée (ex: email déjà existant)
  if (err.code === '23505') {
    return res.status(409).json({ message: 'Cette valeur existe déjà' });
  }

  // Clé étrangère invalide (ex: etudiant_id inexistant)
  if (err.code === '23503') {
    return res.status(400).json({ message: 'Référence invalide' });
  }

  // Erreur avec statut défini dans un service (ex: err.status = 401)
  res.status(err.status || 500).json({
    message: err.message || 'Erreur interne du serveur'
  });
};

module.exports = errorMiddleware;