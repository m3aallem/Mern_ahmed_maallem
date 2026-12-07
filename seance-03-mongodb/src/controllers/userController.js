const User = require('../models/userModel');
const Article = require('../models/articleModel');

// Traduit les erreurs Mongoose en codes HTTP propres
const gererErreur = (err, res) => {
  if (err.name === 'ValidationError') return res.status(400).json({ message: err.message });
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Identifiant de ressource invalide (format ObjectId attendu)' });
  }
  if (err.code === 11000) return res.status(409).json({ message: 'Cet email est deja utilise' });
  return res.status(500).json({ message: err.message });
};

// POST /api/users
const createUser = async (req, res) => {
  try {
    const { name, email, age, role, bio, phone } = req.body;
    if (!name || !email) {
      return res.status(400).json({ message: "Le nom et l'email sont requis" });
    }
    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      return res.status(409).json({ message: 'Cet email est deja utilise' });
    }
    const user = await User.create({ name, email, age, role, bio, phone });
    res.status(201).json(user);
  } catch (err) {
    gererErreur(err, res);
  }
};

// GET /api/users
const getUsers = async (req, res) => {
  try {
    const users = await User.find();
    res.status(200).json(users);
  } catch (err) {
    gererErreur(err, res);
  }
};

// GET /api/users/:id  (Exercice 2 : CastError -> 400)
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouve' });
    }
    res.status(200).json(user);
  } catch (err) {
    gererErreur(err, res);
  }
};

// DELETE /api/users/:id  (Exercice 1 : intégrité référentielle)
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouve' });
    }
    const aDesArticles = await Article.findOne({ author: req.params.id });
    if (aDesArticles) {
      return res.status(400).json({ message: 'Impossible de supprimer un utilisateur ayant des articles publies' });
    }
    await User.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: 'Utilisateur supprime avec succes', id: req.params.id });
  } catch (err) {
    gererErreur(err, res);
  }
};

module.exports = { createUser, getUsers, getUserById, deleteUser };
