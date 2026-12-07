// =====================================================================
// Séance 2 — server.js = le « chef d'orchestre »
// Il ne contient AUCUNE logique métier : configuration + montage des routeurs.
// =====================================================================
const express = require('express');
const articleRoutes = require('./routes/articleRoutes');
const userRoutes = require('./routes/userRoutes');

const app = express();
const PORT = 3000;

// Middlewares globaux
app.use(express.json()); // indispensable pour lire req.body

// Montage des routeurs sous leur préfixe
app.use('/api/articles', articleRoutes);
app.use('/api/users', userRoutes);

// Route d'accueil
app.get('/', (req, res) => {
  res.json({ message: 'API du Blog - Serveur Modulaire Opérationnel (SoC)' });
});

app.listen(PORT, () => {
  console.log(`Serveur modulaire en écoute sur http://localhost:${PORT}`);
});
