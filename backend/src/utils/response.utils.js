// Uniformise toutes les réponses API
// Le frontend reçoit toujours le même format JSON

const successResponse = (res, status, message, data = {}) => {
  return res.status(status).json({
    success: true,
    message,
    ...data
    // Exemple résultat : { success: true, message: "Connexion réussie",
    //                      token: "...", utilisateur: {...} }
  });
};

const errorResponse = (res, status, message) => {
  return res.status(status).json({
    success: false,
    message
  });
};

module.exports = { successResponse, errorResponse };