import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import { protect } from './middleware/authMiddleware.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: ['http://localhost:5173', 'http://127.0.0.1:5173'] }));
app.use(express.json());

let articles = [
  {
    id: 1,
    titre: 'Securite Stateless avec JWT',
    auteur: 'Dr. Abdelweheb GUEDDES',
    categorie: 'Cybersecurite',
    contenu: 'Un jeton JWT signe avec HMAC-SHA256 permet au serveur Express de verifier l identite du client sans stocker de session en RAM.'
  },
  {
    id: 2,
    titre: 'Gestion de Session dans Redux Toolkit',
    auteur: 'Ing. Slim',
    categorie: 'Architecture',
    contenu: 'Stocker { user, token } dans un authSlice Redux permet de suivre auth/loginSuccess et auth/logout en direct dans Redux DevTools.'
  },
  {
    id: 3,
    titre: 'Composant Sentinelle ProtectedRoute',
    auteur: 'Dr. Abdelweheb GUEDDES',
    categorie: 'Front-End',
    contenu: 'Un wrapper de 8 lignes lit state.auth.user via useSelector() et redirige les visiteurs non connectes vers /login.'
  }
];

// Routeur d'authentification : POST /api/auth/register et POST /api/auth/login
app.use('/api/auth', authRoutes);

// Lecture publique
app.get('/api/articles', (req, res) => res.status(200).json(articles));

app.get('/api/articles/:id', (req, res) => {
  const article = articles.find((a) => a.id === parseInt(req.params.id, 10));
  if (!article) return res.status(404).json({ message: 'Article introuvable.' });
  res.status(200).json(article);
});

// Écriture protégée : protect vérifie le Bearer et remplit req.user
app.post('/api/articles', protect, (req, res) => {
  const { titre, categorie, contenu } = req.body;
  if (!titre || !contenu) return res.status(400).json({ message: 'Titre et contenu requis.' });
  const nouvelArticle = {
    id: Date.now(),
    titre,
    categorie: categorie || 'Cybersecurite',
    auteur: req.user.name, // l'auteur vient du jeton, pas du formulaire
    contenu
  };
  articles = [nouvelArticle, ...articles];
  res.status(201).json(nouvelArticle);
});

app.delete('/api/articles/:id', protect, (req, res) => {
  const id = parseInt(req.params.id, 10);
  articles = articles.filter((a) => a.id !== id);
  res.status(200).json({ message: 'Article supprime.', id });
});

app.listen(PORT, () => {
  console.log(`[API Express + JWT] Serveur actif sur http://localhost:${PORT}`);
  console.log('Compte test : etudiant@polytecsousse.tn / mern2026');
});
