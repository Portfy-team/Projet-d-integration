const jwt = require('jsonwebtoken');

// Middleware 1 : vérifier le token JWT
// S'exécute avant le controller sur les routes protégées
const verifierToken = (req, res, next) => {

  // Format du header : Authorization: Bearer <token>
  const authHeader = req.headers['authorization'];
  const token      = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Accès refusé : token manquant' });
  }

  try {
    // Vérifie la signature et l'expiration
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Injecte les infos dans req — accessible dans tous les controllers
    req.user = decoded; // { id, email, role }

    next(); // passe au controller
  } catch (err) {
    return res.status(403).json({ message: 'Token invalide ou expiré' });
  }
};

// Middleware 2 : vérifier le rôle
// Toujours utilisé APRÈS verifierToken
// Exemple d'usage : verifierRole('professeur')
const verifierRole = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Accès refusé. Rôle requis : ${roles.join(' ou ')}`
      });
    }
    next();
  };
};

module.exports = { verifierToken, verifierRole };