# MERN Stack — Comptes-rendus des TP (Séances 1 à 9)

Cours **MERN Stack**, Dr. Abdelweheb GUEDDES, École Polytechnique de Sousse, 2026-2027.
Étudiant(e) : **Ahmed Maallem — 5ème DS G1**

Chaque dossier contient le **code complet et testé** de la séance, son **compte-rendu** (`COMPTE_RENDU.md`), les **tests HTTP** (`TESTS_HTTP.md`, équivalents des requêtes Postman) et les **captures d'écran** des applications React. La version PDF de chaque compte-rendu (avec les annexes : tests, captures, code) se trouve dans [`pdf/`](pdf/).

| Séance | Thème | Dossier | Compte-rendu | PDF |
|---|---|---|---|---|
| S1 | Premier serveur Express (GET/POST, params, query, body) | [seance-01-express](seance-01-express) | [CR](seance-01-express/COMPTE_RENDU.md) | [PDF](pdf/seance-01-express.pdf) |
| S2 | Architecture SoC : routes / controllers / utils, CRUD complet | [seance-02-architecture-soc](seance-02-architecture-soc) | [CR](seance-02-architecture-soc/COMPTE_RENDU.md) | [PDF](pdf/seance-02-architecture-soc.pdf) |
| S3 | MongoDB & Mongoose : schémas, validation, populate, async/await | [seance-03-mongodb](seance-03-mongodb) | [CR](seance-03-mongodb/COMPTE_RENDU.md) | [PDF](pdf/seance-03-mongodb.pdf) |
| S4 | Authentification JWT, bcrypt, protect / adminOnly (RBAC) | [seance-04-jwt](seance-04-jwt) | [CR](seance-04-jwt/COMPTE_RENDU.md) | [PDF](pdf/seance-04-jwt.pdf) |
| S5 | React + Vite, JSX, useState, useEffect | [seance-05-react-hooks](seance-05-react-hooks) | [CR](seance-05-react-hooks/COMPTE_RENDU.md) | [PDF](pdf/seance-05-react-hooks.pdf) |
| S6 | useContext & Redux Toolkit (panier TechStore) | [seance-06-redux-toolkit](seance-06-redux-toolkit) | [CR](seance-06-redux-toolkit/COMPTE_RENDU.md) | [PDF](pdf/seance-06-redux-toolkit.pdf) |
| S7 | React Router v6 (SPA) & Axios / CORS | [seance-07-router-axios](seance-07-router-axios) | [CR](seance-07-router-axios/COMPTE_RENDU.md) | [PDF](pdf/seance-07-router-axios.pdf) |
| S8 | Authentification full-stack : authSlice, intercepteurs, ProtectedRoute | [seance-08-auth-redux](seance-08-auth-redux) | [CR](seance-08-auth-redux/COMPTE_RENDU.md) | [PDF](pdf/seance-08-auth-redux.pdf) |
| S9 | IA Gemini (proxy BFF) & déploiement Atlas / Render / Vercel | [seance-09-gemini-deploiement](seance-09-gemini-deploiement) | [CR](seance-09-gemini-deploiement/COMPTE_RENDU.md) | [PDF](pdf/seance-09-gemini-deploiement.pdf) |

**Révision pour le test technique :**

* [REVISION.md](REVISION.md) ([PDF](pdf/REVISION_Guide_Debutant_MERN.pdf)) : guide **débutant** qui reprend tout depuis zéro (architecture, contrôleurs, routes, services, Axios, hooks, Redux, authentification), avec un quiz progressif corrigé.
* [REVISION_RAPIDE.md](REVISION_RAPIDE.md) ([PDF](pdf/REVISION_Aide_Memoire_Rapide.pdf)) : aide-mémoire détaillé par séance, avec les pièges et un quiz de 22 QCM et 10 exercices de code.

## Lancer une séance

Back end seul (S1 à S4) :

```bash
cd seance-01-express        # ou seance-02-architecture-soc
npm install && npm run dev  # http://localhost:3000
```

Pour S3 et S4, copier d'abord `.env.example` en `.env`, puis renseigner `MONGODB_URI` (URI locale ou Atlas) et `JWT_SECRET`.

React (S5 et S6) :

```bash
cd seance-05-react-hooks
npm install && npm run dev  # http://localhost:5173
```

Full-stack (S7 à S9) : ouvrir deux terminaux.

```bash
npm install
npm run server   # API Express sur http://localhost:5000
npm run dev      # front React sur http://localhost:5173
```

Pour S9, copier `.env.example` en `server/.env` et ajouter `GEMINI_API_KEY`. Sans clé, l'API répond en **mode démo**.

## Sécurité

Aucun fichier `.env` n'est versionné (voir `.gitignore`). Seuls les fichiers `.env.example` (sans secret) sont publiés.

## Outils

* `scripts/http.sh` : génère les fichiers `TESTS_HTTP.md` (requêtes curl, statut reçu, JSON de réponse).
* `scripts/build_pdf.py` : assemble chaque compte-rendu, ses tests, ses captures et son code dans `pdf/` (avec pandoc et Playwright).
