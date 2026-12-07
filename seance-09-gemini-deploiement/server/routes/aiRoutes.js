import express from 'express';
import rateLimit from 'express-rate-limit';
import { protect } from '../middleware/authMiddleware.js';
import { genererBrouillon, resumerArticle } from '../services/geminiService.js';

const router = express.Router();

// Défi 2 : anti-abus -> 10 requêtes / minute / IP pour protéger le quota Gemini
const limiteurIA = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Trop de requetes IA : reessayez dans une minute.' }
});

// POST /api/ai/draft — protégé par JWT (seuls les membres consomment le quota)
router.post('/draft', limiteurIA, protect, async (req, res) => {
  const { titre, ton } = req.body;
  if (!titre || titre.trim().length < 3) {
    return res.status(400).json({ message: 'Titre requis (3 caracteres min).' });
  }
  try {
    const brouillon = await genererBrouillon(titre.trim(), ton);
    res.status(200).json({ brouillon });
  } catch (err) {
    res.status(502).json({ message: 'Erreur lors de la generation Gemini.' }); // 502 : erreur du service amont
  }
});

// POST /api/ai/summarize — synthèse JSON en 3 points clés
router.post('/summarize', limiteurIA, async (req, res) => {
  const { titre, contenu } = req.body;
  if (!contenu || contenu.trim().length < 30) {
    return res.status(400).json({ message: 'Contenu trop court pour un resume.' });
  }
  try {
    const synthese = await resumerArticle(titre || 'Article MERN', contenu.trim());
    res.status(200).json(synthese);
  } catch (err) {
    res.status(502).json({ message: 'Erreur lors de la synthese Gemini.' });
  }
});

export default router;
