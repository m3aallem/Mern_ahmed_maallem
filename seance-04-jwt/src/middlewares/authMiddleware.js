const jwt = require('jsonwebtoken');
const User = require('../models/userModel');

// 1. protect : vérifie l'en-tête "Authorization: Bearer <token>"
const protect = async (req, res, next) => {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) {
    try {
      const token = auth.split(' ')[1];                         // "Bearer xxx" -> "xxx"
      const decoded = jwt.verify(token, process.env.JWT_SECRET); // vérifie la signature + l'expiration
      req.user = await User.findById(decoded.id).select('-password'); // identité sûre, sans le hash
      if (!req.user) {
        return res.status(401).json({ message: 'Non autorise, utilisateur introuvable' });
      }
      return next();
    } catch (err) {
      // Exercice 3 : distinguer un jeton expiré d'un jeton falsifié
      if (err.name === 'TokenExpiredError') {
        return res.status(401).json({ message: 'Votre session a expire, veuillez vous reconnecter' });
      }
      return res.status(401).json({ message: 'Non autorise, token invalide ou expire' });
    }
  }
  return res.status(401).json({ message: 'Non autorise, aucun token fourni' });
};

// 2. adminOnly : contrôle d'accès basé sur les rôles (RBAC) — à placer APRÈS protect
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  return res.status(403).json({ message: 'Acces refuse : droits administrateur requis' });
};

module.exports = { protect, adminOnly };
