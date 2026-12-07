// Inchangé par rapport à la séance 2 : c'est tout l'intérêt de l'architecture SoC
const express = require('express');
const router = express.Router();
const c = require('../controllers/articleController');

router.get('/', c.getAllArticles);
router.get('/:id', c.getArticleById);
router.post('/', c.createArticle);
router.put('/:id', c.updateArticle);
router.delete('/:id', c.deleteArticle);

module.exports = router;
