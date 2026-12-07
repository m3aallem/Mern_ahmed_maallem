const express = require('express');
const router = express.Router();
const c = require('../controllers/articleController');
const { protect } = require('../middlewares/authMiddleware');

// Lecture publique
router.get('/', c.getAllArticles);
// Exercice 2 : déclarée AVANT '/:id', sinon Express prendrait "my-articles" pour un id
router.get('/my-articles', protect, c.getMyArticles);
router.get('/:id', c.getArticleById);

// Écriture protégée par JWT
router.post('/', protect, c.createArticle);
router.put('/:id', protect, c.updateArticle);
router.delete('/:id', protect, c.deleteArticle);

module.exports = router;
