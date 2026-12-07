// =====================================================================
// Séance 1 — Mon premier serveur Express : l'API d'un blog
// Lancer : npm run dev   (node --watch redémarre à chaque sauvegarde)
// =====================================================================
const express = require('express'); // 1. charger la bibliothèque Express
const app = express();              // 2. créer l'application : c'est notre serveur
const PORT = 3000;

// Middleware global : transforme le corps JSON reçu (texte) en objet dans req.body.
// Il doit être déclaré AVANT les routes qui lisent req.body.
app.use(express.json());

// ---------------------------------------------------------------------
// TP guidé
// ---------------------------------------------------------------------

// Étape 2 : GET / -> message de bienvenue
app.get('/', (req, res) => {
  res.json({ message: "Bonjour, je suis l'API du blog" });
});

// Étape 3 : nos données (en mémoire : elles reviennent à l'état initial à chaque redémarrage)
const articles = [
  { id: 1, title: 'Bienvenue sur le blog', author: 'Admin' },
  { id: 2, title: 'Mon premier serveur Express', author: 'Aya' },
  { id: 3, title: 'Tester une API avec Postman', author: 'Aya' }
];
let prochainId = 4; // le prochain id à attribuer

// Étapes 3 + 5 : GET /api/articles (+ filtre optionnel ?author=Aya)
// Remarque : on ne déclare qu'UNE seule route GET /api/articles. Si on en déclare deux,
// Express exécute toujours la première qui correspond et la seconde n'est jamais atteinte.
app.get('/api/articles', (req, res) => {
  const { author } = req.query; // = const author = req.query.author;
  let resultat = articles;
  if (author) {
    resultat = articles.filter(a => a.author === author);
  }
  res.json({ total: resultat.length, articles: resultat });
});

// Étape 4 : GET /api/articles/:id -> un seul article (ou 404)
app.get('/api/articles/:id', (req, res) => {
  const id = Number(req.params.id); // "2" (texte) -> 2 (nombre)
  const article = articles.find(a => a.id === id);
  if (!article) {
    return res.status(404).json({ error: `Article ${id} introuvable` });
  }
  res.json(article);
});

// Étape 6 : POST /api/articles -> crée un article { title, author }
app.post('/api/articles', (req, res) => {
  const { title, author } = req.body;
  if (!title || !author) {
    return res.status(400).json({ error: "Le titre et l'auteur sont obligatoires" });
  }
  const nouvelArticle = { id: prochainId, title, author };
  prochainId = prochainId + 1;
  articles.push(nouvelArticle);
  res.status(201).json({ message: 'Article créé', article: nouvelArticle });
});

// ---------------------------------------------------------------------
// Travail à rendre — Exercice 1 : compléter l'API
// ---------------------------------------------------------------------

// Q1 ★ : GET /about -> nom de l'application, auteur, version
app.get('/about', (req, res) => {
  res.json({
    application: 'API du blog',
    auteur: 'Nom Prénom', // <-- mettez votre nom
    institution: 'École Polytechnique de Sousse',
    version: '1.0.0'
  });
});

// Q2 ★ : un tableau de trois utilisateurs
const users = [
  { id: 1, name: 'Aya', email: 'aya@example.com' },
  { id: 2, name: 'Omar', email: 'omar@example.com' },
  { id: 3, name: 'Youssef', email: 'youssef@example.com' }
];

// Q2 ★ + Q5 ★★★ (bonus) : GET /api/users et filtre ?name=Aya
app.get('/api/users', (req, res) => {
  const { name } = req.query;
  let resultat = users;
  if (name) {
    resultat = users.filter(u => u.name === name);
  }
  res.json({ total: resultat.length, users: resultat });
});

// Q3 ★★ : GET /api/users/:id -> l'utilisateur ou 404
app.get('/api/users/:id', (req, res) => {
  const id = Number(req.params.id);
  const user = users.find(u => u.id === id);
  if (!user) {
    return res.status(404).json({ error: `Utilisateur ${id} introuvable` });
  }
  res.json(user);
});

// Q4 ★★ : POST /contact { email, message } -> 400 si un champ manque, sinon 200
app.post('/contact', (req, res) => {
  const { email, message } = req.body;
  if (!email || !message) {
    return res.status(400).json({ error: "L'email et le message sont obligatoires" });
  }
  res.status(200).json({ message: 'Merci, votre message a bien été reçu' });
});

// Démarrer le serveur : il attend les requêtes sur le port 3000
app.listen(PORT, () => {
  console.log(`Serveur disponible sur http://localhost:${PORT}`);
});
