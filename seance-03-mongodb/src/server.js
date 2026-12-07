// =====================================================================
// Séance 3 — server.js : charge .env, se connecte à MongoDB PUIS écoute
// =====================================================================
const express = require('express');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const articleRoutes = require('./routes/articleRoutes');
const userRoutes = require('./routes/userRoutes');

dotenv.config(); // charge .env dans process.env (à faire tout au début)

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use('/api/articles', articleRoutes);
app.use('/api/users', userRoutes);

// IIFE asynchrone : on attend la connexion avant d'accepter des requêtes
(async () => {
  try {
    await connectDB(process.env.MONGODB_URI);
    app.listen(PORT, () => {
      console.log(`Serveur MERN en ecoute sur http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Erreur critique de demarrage du serveur :', err.message);
    process.exit(1);
  }
})();
