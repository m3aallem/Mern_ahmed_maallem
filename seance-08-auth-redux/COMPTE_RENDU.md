---
title: "Compte-rendu — Séance 8 : Authentification Full-Stack — JWT, Redux & Routes Protégées"
subtitle: "Cours MERN Stack — Dr. Abdelweheb GUEDDES — École Polytechnique de Sousse — 2026-2027"
author: "Ahmed Maallem — Groupe : 5ème DS G1"
---

# Objectif de la séance

Brancher le front React sur l'authentification JWT de la séance 4 :

* stocker la session dans un slice Redux **`authSlice`** persisté dans `localStorage` ;
* injecter automatiquement le jeton avec un **intercepteur Axios** ;
* protéger les pages avec un composant sentinelle **`<ProtectedRoute>`** ;
* sécuriser côté Express les routes d'écriture avec le middleware `protect`.

Compte de test : `etudiant@polytecsousse.tn` / `mern2026`.

```text
server/
├── middleware/authMiddleware.js # protect : jwt.verify(token, JWT_SECRET) -> req.user
├── routes/authRoutes.js         # POST /api/auth/register, POST /api/auth/login (bcrypt)
└── server.js                    # POST/DELETE /api/articles protégés ; auteur = req.user.name
src/
├── redux/authSlice.js           # { user, token } + loginSuccess / logout
├── redux/store.js               # reducer: { auth }
├── services/api.js              # intercepteurs de requête (Bearer) et de réponse (401)
├── components/ProtectedRoute.jsx# !user -> <Navigate to="/login" replace />
├── components/Navbar.jsx        # « Bonjour, <nom> » + Déconnexion, ou Connexion
└── pages/Login.jsx, Register.jsx, ArticleDetail.jsx (bouton Supprimer conditionnel)
```

# 1. Réponse à l'encadré « Prédisez »

**L'utilisateur modifie `"role": "author"` en `"role": "admin"` dans le Local Storage : peut-il supprimer un article sans jeton valide ?**
**Non.** `localStorage` et Redux ne servent qu'à **l'affichage** (montrer ou masquer un bouton). La vraie sécurité est sur le serveur : chaque route privée passe par `protect`, qui exécute `jwt.verify(token, JWT_SECRET)`. Le rôle utilisé par Express est celui **signé dans le jeton**. Modifier un seul caractère du jeton casse la signature et donne **401 Unauthorized**. Sans le secret, le client ne peut pas fabriquer un jeton valide.

# 2. Le flux complet

1. **Login** : `api.post('/auth/login', { email, password })`. Express vérifie avec `bcrypt.compare` et renvoie `{ token, user }`.
2. `dispatch(loginSuccess({ token, user }))` : le reducer met à jour le state **et** écrit `token` et `user` dans `localStorage`.
3. Au rechargement (F5), `initialState` relit `localStorage` **de façon synchrone**, donc l'utilisateur reste connecté.
4. **Intercepteur de requête** : avant chaque appel, `config.headers.Authorization = `Bearer ${token}``. Le jeton est lu avec `store.getState().auth.token`, car `api.js` n'est pas un composant (pas de hook possible). Il faut toujours `return config`.
5. **`<ProtectedRoute>`** entoure `/nouveau` : un visiteur est redirigé vers `/login` avec `<Navigate replace />` (`replace` évite de revenir sur la page protégée avec le bouton Précédent).
6. **Express** : `protect` vérifie le jeton et place l'utilisateur dans `req.user`. L'auteur de l'article est `req.user.name` et ne vient **jamais** du corps de la requête.
7. **Logout** : `dispatch(logout())` vide le state et `localStorage`.

# 3. Parcours testé (captures en Annexe B, requêtes en Annexe A)

| Scénario | Résultat |
|---|---|
| Visiteur sur `/nouveau` | redirigé vers `/login` (capture 01) |
| Visiteur sur un détail d'article | pas de bouton Supprimer (capture 02) |
| Connexion | Navbar « Bonjour, ... » + Déconnexion ; F5 garde la session (capture 03) |
| `/nouveau` connecté puis publication | `POST` 201, auteur rempli par le serveur (captures 04–05) |
| Détail d'article connecté | bouton Supprimer visible (capture 06) |
| `POST /api/articles` sans jeton (`TESTS_HTTP.md`) | **401** |
| Jeton modifié d'un caractère | **401** (signature invalide) |

# 4. Défis

**Défi 1 — Bouton Supprimer conditionnel.** On lit `const user = useSelector((state) => state.auth.user);` puis on écrit `{user && <button onClick={handleDelete}>Supprimer</button>}`. C'est un confort d'interface : la protection réelle reste le 401/403 côté serveur.

**Défi 2 — Déconnexion automatique sur 401.**
```js
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || '';
    if (error.response?.status === 401 && !url.includes('/auth/login')) {
      store.dispatch(logout());          // purge Redux + localStorage
      window.location.assign('/login');
    }
    return Promise.reject(error);        // le composant reçoit quand même l'erreur
  }
);
```
On exclut `/auth/login` pour qu'un mauvais mot de passe affiche un message d'erreur au lieu de recharger la page.

**Défi 3 — Second compte.** Inscription via `/register`, connexion, vérification de `state.auth.user` dans Redux DevTools, puis publication d'un article : l'auteur affiché est bien le **nom du nouveau compte** (lu dans `req.user.name`).

# 5. Diagnostic des erreurs

| Symptôme | Cause |
|---|---|
| 401 alors que l'utilisateur est connecté | `return config` oublié dans l'intercepteur, ou en-tête mal formé (il faut `Bearer ` + jeton) |
| Déconnecté après F5 | `initialState` ne relit pas `localStorage` |
| Boucle de redirection vers `/login` | l'intercepteur 401 s'applique aussi à la requête de login |
| *jwt malformed* | le jeton envoyé vaut `"null"` ou `"undefined"` (chaîne) |

# Ce que je retiens

1. Le front **affiche** selon l'état d'authentification ; le back **décide** (`protect` + `jwt.verify`).
2. `authSlice` + `localStorage` : session persistante après F5.
3. Intercepteur de requête = `Authorization: Bearer <token>` ajouté automatiquement ; intercepteur de réponse = gestion globale du 401.
4. `<ProtectedRoute>` + `<Navigate to="/login" replace />`.
5. Ne jamais faire confiance au client : l'auteur et le rôle viennent du jeton vérifié.
