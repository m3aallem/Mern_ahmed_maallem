// Connexion centralisée à MongoDB (Atlas ou local)
const mongoose = require('mongoose');

async function connectDB(uri) {
  if (!uri) {
    throw new Error("L'URI MongoDB est manquant dans les variables d'environnement (.env)");
  }
  await mongoose.connect(uri, { autoIndex: true }); // crée les index (ex : unique) en développement
  console.log('Connexion a MongoDB reussie avec succes !');
}

module.exports = connectDB;
