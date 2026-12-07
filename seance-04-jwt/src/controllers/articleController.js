const Article = require('../models/articleModel');

const gererErreur = (err, res) => {
  if (err.name === 'ValidationError') return res.status(400).json({ message: err.message });
  if (err.name === 'CastError') return res.status(400).json({ message: 'Identifiant invalide' });
  return res.status(500).json({ message: err.message });
};

// L'utilisateur est propriétaire OU administrateur ?
const peutModifier = (article, user) =>
  article.author.toString() === user._id.toString() || user.role === 'admin';

// GET /api/articles (public)
const getAllArticles = async (req, res) => {
  try {
    const articles = await Article.find().populate('author', 'name email role');
    res.status(200).json(articles);
  } catch (err) {
    gererErreur(err, res);
  }
};

// GET /api/articles/:id (public)
const getArticleById = async (req, res) => {
  try {
    const article = await Article.findById(req.params.id).populate('author', 'name email role');
    if (!article) return res.status(404).json({ message: 'Article non trouve' });
    res.status(200).json(article);
  } catch (err) {
    gererErreur(err, res);
  }
};

// Exercice 2 — GET /api/articles/my-articles (protégé)
const getMyArticles = async (req, res) => {
  try {
    const articles = await Article.find({ author: req.user._id }).populate('author', 'name email role');
    res.status(200).json({ total: articles.length, articles });
  } catch (err) {
    gererErreur(err, res);
  }
};

// POST /api/articles (protégé) — l'auteur vient du TOKEN, jamais du body
const createArticle = async (req, res) => {
  try {
    const { title, content } = req.body;
    if (!title || !content) {
      return res.status(400).json({ message: 'Titre et contenu obligatoires' });
    }
    const newArticle = await Article.create({ title, content, author: req.user._id });
    const populated = await newArticle.populate('author', 'name email role');
    res.status(201).json(populated);
  } catch (err) {
    gererErreur(err, res);
  }
};

// PUT /api/articles/:id (protégé : auteur ou admin)
const updateArticle = async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);
    if (!article) return res.status(404).json({ message: 'Article non trouve' });
    if (!peutModifier(article, req.user)) {
      return res.status(403).json({ message: "Action interdite : vous n'etes pas l'auteur de cet article" });
    }
    article.title = req.body.title || article.title;
    article.content = req.body.content || article.content;
    const updated = await article.save();
    const populated = await updated.populate('author', 'name email role');
    res.status(200).json(populated);
  } catch (err) {
    gererErreur(err, res);
  }
};

// DELETE /api/articles/:id (protégé : auteur ou admin)
const deleteArticle = async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);
    if (!article) return res.status(404).json({ message: 'Article non trouve' });
    if (!peutModifier(article, req.user)) {
      return res.status(403).json({ message: "Action interdite : vous n'etes pas l'auteur de cet article" });
    }
    await Article.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: 'Article supprime avec succes', id: req.params.id });
  } catch (err) {
    gererErreur(err, res);
  }
};

module.exports = { getAllArticles, getArticleById, getMyArticles, createArticle, updateArticle, deleteArticle };
