---
title: "Compte-rendu — Séance 4 : Authentification JWT & Sécurité des Routes"
subtitle: "Cours MERN Stack — Dr. Abdelweheb GUEDDES — École Polytechnique de Sousse — 2026-2027"
author: "Ahmed Maallem — Groupe : 5ème DS G1"
---

# Objectif de la séance

Sécuriser l'API : hacher les mots de passe avec **bcryptjs**, émettre et vérifier des **JSON Web Tokens**, protéger les routes avec le middleware **`protect`** et contrôler l'accès par rôle (**RBAC**) avec **`adminOnly`**.

```text
src/
├── middlewares/authMiddleware.js   # protect (401) + adminOnly (403)
├── controllers/userController.js   # register, login, profile, getAllUsers, updatePassword, updateUserRole
├── controllers/articleController.js# auteur = req.user._id ; contrôle propriétaire/admin
├── routes/userRoutes.js            # /register /login /profile /update-password / /:id/role
└── routes/articleRoutes.js         # GET public ; POST/PUT/DELETE protégés ; /my-articles
scripts/createAdmin.js              # crée le premier administrateur
```

`.env` : `PORT`, `MONGODB_URI`, `JWT_SECRET` (longue phrase aléatoire) et `JWT_EXPIRES_IN` (`1d`).

# 1. Réponse à l'encadré « Prédisez »

**Pourquoi ne pas utiliser un chiffrement réversible (AES) ou un hachage rapide (MD5, SHA-256 brut) ? Que font les rainbow tables ?**

* **Chiffrement réversible (AES)** : qui possède la clé retrouve **tous** les mots de passe en clair. Or cette clé est sur le serveur : une intrusion la révèle en même temps que la base. Un serveur n'a jamais besoin de connaître le mot de passe, seulement de **vérifier** qu'il est correct.
* **Hachage rapide sans sel (MD5/SHA-256)** : c'est irréversible, mais **déterministe et très rapide**. Deux utilisateurs avec le même mot de passe ont le même hash, et un GPU teste des milliards de candidats par seconde.
* **Rainbow tables** : ce sont des tables pré-calculées « hash → mot de passe » pour les mots de passe courants. Avec du MD5 ou SHA-256 sans sel, il suffit de chercher le hash dans la table pour retrouver le mot de passe instantanément.
* **bcrypt** résout ces trois problèmes : fonction **à sens unique**, **sel aléatoire** propre à chaque hash (les tables pré-calculées deviennent inutiles, et deux mots de passe identiques donnent deux hashs différents), et **facteur de coût** (`genSalt(10)` = 2¹⁰ itérations) qui ralentit volontairement chaque essai.

# 2. Notions clés

* **Hash bcrypt** : `$2a$10$<sel de 22 car.><hash de 31 car.>` = 60 caractères. `bcrypt.compare(saisie, hash)` extrait le sel du hash, re-hache la saisie et compare **en temps constant**.
* **JWT = `Header.Payload.Signature`** : header `{alg: HS256, typ: JWT}`, payload `{ id, role, iat, exp }`, signature `HMAC-SHA256(header.payload, JWT_SECRET)`. Le payload est seulement **encodé en Base64Url, pas chiffré** : on n'y met jamais de donnée sensible. Seul le détenteur de `JWT_SECRET` peut produire une signature valide, donc modifier le payload invalide le jeton.
* **Stateless** : le serveur ne garde aucune session. Le client renvoie `Authorization: Bearer <token>` à chaque requête.
* **Chaîne de middlewares** : `router.get('/', protect, adminOnly, getAllUsers)`. Chaque middleware appelle `next()` ou répond lui-même (401/403).
* **Ne jamais faire confiance au client** : l'auteur d'un article vient de `req.user._id` (jeton vérifié), jamais de `req.body.authorId`. `.select('-password')` n'expose jamais le hash.
* **401 ou 403** : **401 Unauthorized** = non authentifié (pas de jeton, jeton invalide ou expiré, identifiants faux). **403 Forbidden** = authentifié mais sans les droits nécessaires.

# 3. Campagne de tests (détail dans l'Annexe A)

| # | Requête | Conditions | Attendu | Obtenu |
|---|---|---|---|---|
| 1 | `POST /api/users/register` | nom, email, mot de passe ≥ 6 | 201 | **201** + token |
| 2 | `POST /api/users/login` | identifiants valides | 200 | **200** + token |
| 3 | `GET /api/users/profile` | sans `Authorization` | 401 | **401** |
| 4 | `GET /api/users/profile` | `Bearer <token>` | 200 | **200** (sans le champ password) |
| 5 | `POST /api/articles` | token + `{ title, content }` | 201 | **201**, author = Aya (venant du token) |
| 6 | `GET /api/users` | token d'un compte `user` | 403 | **403** |
| + | `register` avec le même email / mot de passe de 3 caractères | | 409 / 400 | **409 / 400** |
| + | `login` avec un mauvais mot de passe / token falsifié | | 401 | **401 / 401** |

**Vérification en base :** le champ `password` de chaque utilisateur commence par **`$2a$10$`** et fait 60 caractères (dump de la collection `users` en fin d'Annexe A). Aucun mot de passe n'est stocké en clair. Pour le rendu, ajouter aussi la capture de l'onglet *Browse Collections* d'Atlas.

# 4. Exercice 1 — Mise à jour sécurisée du mot de passe

`PUT /api/users/update-password` (protégé par `protect`) avec `{ oldPassword, newPassword }` : on relit l'utilisateur **avec** son hash (`User.findById(req.user._id)`, car `req.user` n'a pas le mot de passe), puis `bcrypt.compare(oldPassword, user.password)`. Si la comparaison échoue : **401** « Ancien mot de passe incorrect ». Sinon : nouveau sel, `bcrypt.hash(newPassword, salt)`, `await user.save()` et **200**.
Tests : ancien mot de passe faux → 401 ; changement → 200 ; connexion avec l'**ancien** mot de passe → 401 ; connexion avec le **nouveau** → 200.

# 5. Exercice 2 — Articles personnels et attribution des rôles

* `GET /api/articles/my-articles` (protégé) : `Article.find({ author: req.user._id })`. La route est déclarée **avant** `GET /:id`, sinon Express prendrait `my-articles` pour un identifiant (CastError).
* **Anti-escalade de privilèges** : `registerUser` force `role: 'user'`. Le test envoie `"role": "admin"` à l'inscription et le compte est créé en `user`.
* `PUT /api/users/:id/role` protégé par `protect, adminOnly`. Le premier administrateur est créé hors API avec `npm run create-admin -- <email> <motdepasse>`. Tests : Omar (user) tente de se promouvoir → **403** ; l'admin le promeut → **200**.
* Contrôle de propriété : Omar modifie l'article d'Aya → **403** ; Aya le modifie → **200** ; l'admin le supprime → **200**.

# 6. Exercice 3 — Jeton expiré

Dans le `catch` de `protect` : si `err.name === 'TokenExpiredError'`, on répond **401** `{ "message": "Votre session a expire, veuillez vous reconnecter" }`. Les autres erreurs (`JsonWebTokenError`) gardent le message générique. Test : serveur lancé avec `JWT_EXPIRES_IN=3s`, connexion, profil immédiatement → 200, profil 5 s plus tard → **401** avec le message d'expiration. La durée est ensuite remise à `1d` dans `.env`.

# Ce que je retiens

1. Jamais de mot de passe en clair : `bcrypt.genSalt(10)` + `bcrypt.hash`, puis `bcrypt.compare` à la connexion.
2. JWT = authentification **sans état** ; signé avec `JWT_SECRET` ; payload lisible par tous.
3. `jwt.sign({ id, role }, secret, { expiresIn: '1d' })` / `jwt.verify(token, secret)`.
4. `protect` (401) puis `adminOnly` (403) : l'identité sûre est dans `req.user`.
5. L'identité et les rôles viennent du **jeton vérifié**, jamais du corps de la requête.
