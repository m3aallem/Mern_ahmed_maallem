const mongoose = require('mongoose');

// Schéma = le plan (types + contraintes) ; Modèle = l'usine (find, create...)
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Le nom est obligatoire'], trim: true },
    email: {
      type: String,
      required: [true, "L'email est obligatoire"],
      unique: true,      // index d'unicité (doublon -> erreur 11000)
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Format d'email invalide (ex : aya@polytechnique.tn)"]
    },
    age: { type: Number, min: [4, "L'age minimum autorise est de 4 ans"] },
    role: {
      type: String,
      enum: { values: ['user', 'admin'], message: "{VALUE} n'est pas un role autorise" },
      default: 'user'
    },
    // Exercice 1 : deux nouveaux champs
    bio: { type: String, maxlength: [200, 'La biographie ne peut pas dépasser 200 caractères'] },
    phone: { type: String, match: [/^\d{8}$/, 'Numéro de 8 chiffres requis'] }
  },
  { timestamps: true } // createdAt + updatedAt automatiques
);

module.exports = mongoose.model('User', userSchema);
