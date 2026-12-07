---
title: "Compte-rendu — Séance 3 : MongoDB Atlas, Mongoose & Asynchronisme"
subtitle: "Cours MERN Stack — Dr. Abdelweheb GUEDDES — École Polytechnique de Sousse — 2026-2027"
author: "Ahmed Maallem — Groupe : 5ème DS G1"
---

# Objectif de la séance

Remplacer les tableaux en mémoire par une base **MongoDB** via l'ODM **Mongoose** : schémas avec validation, modèles, requêtes asynchrones (`async/await` + `try/catch`), relation 1:N entre `Article` et `User` résolue par `.populate()`, et secrets protégés dans `.env`.

```text
seance-03-mongodb/
├── .env.example        # PORT, MONGODB_URI (le vrai .env est ignoré par Git)
└── src/
    ├── server.js       # dotenv.config() -> connectDB() -> app.listen()
    ├── config/db.js    # mongoose.connect(uri)
    ├── models/         # userModel.js, articleModel.js (schémas)
    ├── controllers/    # async/await + gestion des erreurs
    └── routes/         # inchangés depuis la séance 2 (+ DELETE users)
```

Lancement : copier `.env.example` en `.env`, y mettre l'URI Atlas (`mongodb+srv://...`) ou locale, puis `npm install && npm run dev`.

> Les tests ont été exécutés sur une instance MongoDB locale (`mongodb://127.0.0.1:27017/blogDB`). Le code est **identique** pour Atlas : seule la valeur de `MONGODB_URI` change. Pour le rendu, il faut remplacer l'URI par celle de votre cluster Atlas et ajouter la capture de l'onglet *Collections* d'Atlas. L'Annexe A montre le contenu équivalent des collections `users` et `articles`.

# 1. Réponse à l'encadré « Prédisez »

**10 POST puis redémarrage du serveur : que reçoit `GET /api/articles` ?**
Avec les tableaux des séances 1 et 2, les données vivent dans la **RAM du processus Node**. `Ctrl+C` détruit le processus, et au redémarrage le tableau est réinitialisé avec ses valeurs de départ : les 10 articles créés sont **perdus**. Le client ne reçoit que les articles initiaux. La RAM est aussi limitée et ne peut pas être partagée entre plusieurs serveurs. Avec MongoDB, les documents sont écrits **sur disque** (dans le cloud avec Atlas). Vérifié : après redémarrage, `GET /api/articles` renvoie toujours l'article créé.

# 2. Notions clés

* **Schéma → Modèle → Document** : `new mongoose.Schema({...})` décrit les types et les contraintes. `mongoose.model('User', schema)` compile un modèle doté des méthodes `find`, `findById`, `findOne`, `create`, `findByIdAndUpdate`, `findByIdAndDelete`. Chaque enregistrement est un document BSON avec un `_id`.
* **Validateurs** : `required`, `unique` (index, doublon = erreur 11000), `trim`, `lowercase`, `match` (expression régulière), `min`/`max`, `maxlength`, `enum`, `default`, et `{ timestamps: true }` qui ajoute `createdAt` et `updatedAt`.
* **Relation 1:N** : `author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }` dans l'article ; `.populate('author', 'name email')` remplace l'identifiant par l'objet utilisateur.
* **Asynchronisme** : chaque requête Mongoose est un aller-retour réseau qui renvoie une **Promesse** (pending → fulfilled/rejected). `await` n'est autorisé que dans une fonction `async`. Il suspend la fonction **sans bloquer** Node.js. Chaque `await` est placé dans un `try { } catch (err) { }` pour que le serveur ne plante pas.
* **Secrets** : `dotenv.config()` charge `.env` dans `process.env`. `.env` est dans `.gitignore`, et `.env.example` documente les variables sans valeur secrète.
* **Démarrage** : le serveur **attend** `await connectDB(...)` avant `app.listen(...)`. Si la connexion échoue, `process.exit(1)`.

# 3. Scénario de tests (Postman → `TESTS_HTTP.md`)

| Test | Statut | Explication |
|---|---|---|
| `POST /api/users` Aya (valide) | **201** | Document créé avec `_id`, `createdAt`, `updatedAt`. |
| `POST /api/users` email sans « @ » et âge 2 | **400** | `ValidationError` (regex `match` + `min: 4`) : rien n'est écrit en base. |
| `POST /api/users` même email | **409 Conflict** | `User.findOne({ email })` trouve un doublon. |
| `POST /api/articles` avec `authorId` d'Aya | **201** | `author` est renvoyé **peuplé** : `{ _id, name, email }`. |
| `GET /api/articles` | **200** | `.populate('author', 'name email')`. |
| `PUT /api/articles/:id` | **200** | `{ new: true, runValidators: true }` renvoie le document modifié. |
| Redémarrage puis `GET /api/articles` | **200** | Les données sont toujours là : **persistance**. |

# 4. Exercice 1 — Intégrité référentielle et contraintes avancées

* `bio` : `{ type: String, maxlength: [200, '...'] }`. `phone` : `match: [/^\d{8}$/, 'Numéro de 8 chiffres requis']`. Le test avec `"12ab"` donne **400**, le test avec `"22123456"` donne **201**.
* `DELETE /api/users/:id` : avant de supprimer, `await Article.findOne({ author: req.params.id })`. Si l'utilisateur a au moins un article, on renvoie **400** avec « Impossible de supprimer un utilisateur ayant des articles publies ». Sinon, on supprime et on renvoie **200**. Les deux cas sont testés : Aya a un article (400), Omar n'en a pas (200). Cela évite des articles dont `author` pointerait vers un utilisateur qui n'existe plus.

# 5. Exercice 2 — Identifiants invalides (CastError)

Un `_id` MongoDB est une chaîne hexadécimale de **24 caractères**. `findById('abc')` lève une `CastError`. Dans le `catch`, on teste `err.name === 'CastError'` et on répond **400** : « Identifiant de ressource invalide (format ObjectId attendu) ». Les autres erreurs donnent 500. On distingue ainsi trois cas :

| Requête | Statut |
|---|---|
| `GET /api/articles/abc` | **400** (format invalide) |
| `GET /api/users/123` | **400** |
| `GET /api/articles/665a1b2c3d4e5f6a7b8c9d0e` (format valide, absent) | **404** |

Les codes de statut sont centralisés dans une petite fonction `gererErreur` par contrôleur : `ValidationError` → 400, `CastError` → 400, code `11000` (index `unique`) → 409, et toute autre erreur → 500.

# Ce que je retiens

1. RAM = volatile ; MongoDB = persistant, indexable, partageable.
2. Mongoose = Schéma (règles) → Modèle (méthodes CRUD) → Documents.
3. Toute opération en base est asynchrone : `async/await` + `try/catch`.
4. Relations par référence `ObjectId` + `ref`, reconstituées avec `.populate()`.
5. Codes : 201 création, 400 validation/CastError, 404 absent, 409 doublon, 500 imprévu.
6. Jamais de secret dans le code : `.env` + `dotenv` + `.gitignore`.
