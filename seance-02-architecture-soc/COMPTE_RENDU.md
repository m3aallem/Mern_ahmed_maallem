---
title: "Compte-rendu — Séance 2 : Structuration de l'API & Architecture SoC"
subtitle: "Cours MERN Stack — Dr. Abdelweheb GUEDDES — École Polytechnique de Sousse — 2026-2027"
author: "Ahmed Maallem — Groupe : 5ème DS G1"
---

# Objectif de la séance

Refactoriser le serveur monolithique de la séance 1 en architecture **SoC** (*Separation of Concerns* : séparation des responsabilités) avec `routes/` et `controllers/`, compléter le CRUD (PUT, DELETE), ajouter le domaine `users` et un module de validation réutilisable.

```text
seance-02-architecture-soc/
├── server.js                    # chef d'orchestre : config + montage des routeurs
├── routes/
│   ├── articleRoutes.js         # aiguilleur : verbe + chemin -> fonction
│   └── userRoutes.js            # (exercice 1)
├── controllers/
│   ├── articleController.js     # logique métier + données
│   └── userController.js        # (exercice 1)
└── utils/
    └── validators.js            # (exercice 2) estNonVide, estEmailValide
```

# 1. Réponses aux encadrés « Prédisez »

**Prédisez 1 — 10 ressources × 5 opérations dans un seul `server.js` ?**
Avec une quinzaine de lignes par route, on dépasse **750 à 1000 lignes** dans un seul fichier, mélangeant configuration, aiguillage, données et logique métier. Ce fichier devient illisible et difficile à tester. Si deux développeurs le modifient en même temps sur Git, ils touchent le même fichier, souvent aux mêmes endroits : on obtient des **conflits de fusion** fréquents. Avec SoC, chacun travaille dans son propre contrôleur ou routeur.

**Prédisez 2 — Après la refactorisation, la réponse de `GET /api/articles` change-t-elle ?**
**Non.** Le client ne voit que l'interface HTTP (méthode, URL, JSON). Seule l'organisation interne du code a changé. `app.use('/api/articles', articleRoutes)` combiné à `router.get('/', ...)` donne exactement la même URL `/api/articles`. Vérifié : la réponse est identique (`total: 3`).

# 2. Le pipeline requête → réponse

1. **`server.js`** (le gérant) : active `express.json()` et **monte** chaque routeur sous un préfixe : `app.use('/api/articles', articleRoutes)`.
2. **`routes/`** (le serveur en salle) : `express.Router()` est une mini-application. Les chemins y sont **relatifs** au préfixe : `router.get('/:id', ...)` répond à `/api/articles/:id`.
3. **`controllers/`** (le chef cuisinier) : la logique (validation, recherche, réponse JSON). Les fonctions sont exportées avec `module.exports = { ... }` et importées avec `require('../controllers/...')`.

# 3. CRUD complet sur les articles (PUT et DELETE)

| Test | Statut | Explication |
|---|---|---|
| `PUT /api/articles/2` `{ "title": "Express et Architecture SoC Maîtrisés" }` | **200** | `findIndex` donne l'indice, on modifie seulement les champs envoyés. |
| `PUT /api/articles/99` | **404** | `findIndex` renvoie **-1** : l'article n'existe pas. |
| `DELETE /api/articles/1` | **200** | `some` vérifie l'existence, `filter` reconstruit le tableau sans l'article. |
| `GET /api/articles` après suppression | **200** | `total` passe de 3 à **2**. |
| `DELETE /api/articles/1` une deuxième fois | **404** | L'article n'existe plus. |

Fonctions de tableau utilisées : `find` (un élément ou `undefined`), `findIndex` (indice ou `-1`, utile pour modifier), `filter` (nouveau tableau, utile pour supprimer), `some` (vrai/faux, utile pour tester l'existence).

# 4. Exercice 1 — Domaine `users` en architecture SoC

`controllers/userController.js` contient un tableau de 2 utilisateurs (`id`, `name`, `email`, `role`) et 4 fonctions exportées : `getAllUsers` (avec filtre `?role=`), `getUserById` (ou 404), `createUser` (validation, 201) et `deleteUser` (ou 404). `routes/userRoutes.js` associe `GET /`, `GET /:id`, `POST /` et `DELETE /:id`. `server.js` monte le routeur avec `app.use('/api/users', userRoutes)`. Le fichier des articles n'a pas été modifié.

| Test | Statut |
|---|---|
| `GET /api/users` (liste complète) | **200** (2 utilisateurs) |
| `GET /api/users?role=admin` | **200** (1 utilisateur) |
| `POST /api/users` `{ "name": "Youssef", "email": "youssef@example.com" }` | **201** |
| `POST /api/users` `{ "name": "Test", "email": "adresse_sans_arobase" }` | **400** email invalide |
| `POST /api/users` avec un nom composé d'espaces | **400** nom vide |
| `DELETE /api/users/2` puis à nouveau | **200** puis **404** |

# 5. Exercice 2 — Module de validation réutilisable

```js
// utils/validators.js
const estNonVide = (chaine) => typeof chaine === 'string' && chaine.trim().length > 0;
const estEmailValide = (email) =>
  typeof email === 'string' && email.includes('@') && email.includes('.');
module.exports = { estNonVide, estEmailValide };
```

Ces fonctions sont importées dans le contrôleur par déstructuration : `const { estNonVide, estEmailValide } = require('../utils/validators');`. La validation n'est écrite qu'une seule fois et peut servir à tous les contrôleurs. `trim()` empêche d'accepter un nom composé uniquement d'espaces.

Toutes les requêtes et réponses détaillées sont dans **`TESTS_HTTP.md`** (Annexe A).

# Ce que je retiens

1. SoC : `server.js` = configuration, `routes/` = aiguillage, `controllers/` = logique métier.
2. `express.Router()` + `app.use(prefixe, router)` : les chemins du routeur sont relatifs au préfixe.
3. CommonJS : `module.exports = { ... }` pour exporter, `require('./chemin')` pour importer.
4. CRUD ↔ HTTP : Create = POST (201), Read = GET (200), Update = PUT (200), Delete = DELETE (200) ; 404 si la ressource n'existe pas.
5. Grâce à ce découpage, passer à MongoDB (séance 3) ne modifiera que les contrôleurs.
