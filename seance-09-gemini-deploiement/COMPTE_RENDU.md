---
title: "Compte-rendu — Séance 9 : IA Générative (Gemini) & Déploiement Cloud"
subtitle: "Cours MERN Stack — Dr. Abdelweheb GUEDDES — École Polytechnique de Sousse — 2026-2027"
author: "Ahmed Maallem — Groupe : 5ème DS G1"
---

# Objectif de la séance

Intégrer l'IA **Gemini** (SDK `@google/genai`, modèle gratuit `gemini-3.5-flash-lite`) via un **proxy BFF** Express sécurisé :

* génération d'un brouillon d'article ;
* synthèse JSON d'un article.

Puis préparer le déploiement : **MongoDB Atlas** (base), **Render** (API Express), **Vercel** (front React).

```text
server/
├── services/geminiService.js # genererBrouillon(titre, ton), resumerArticle(titre, contenu)
├── routes/aiRoutes.js        # POST /api/ai/draft (protect + rate limit), POST /api/ai/summarize
└── server.js                 # CORS dynamique (CORS_ORIGINS), /api/health, process.env.PORT
src/services/api.js           # baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
src/pages/ArticleCreate.jsx   # select « ton » + bouton « Générer avec Gemini »
src/pages/ArticleDetail.jsx   # panneau « Synthèse Express par Gemini »
vercel.json                   # réécriture SPA : toutes les routes -> /index.html
.env.example                  # GEMINI_API_KEY, JWT_SECRET, MONGO_URI, CORS_ORIGINS, VITE_API_URL
```

# 1. Réponse à l'encadré « Prédisez »

**Clé placée dans `VITE_GEMINI_API_KEY` et appel direct de Gemini depuis React : quel risque en production ?**
Pendant `vite build`, **toute variable `VITE_*` est copiée en clair** dans les fichiers JavaScript de `dist/`. N'importe quel visiteur peut ouvrir les DevTools (onglets Sources ou Network), récupérer la clé et **épuiser le quota** du compte Google Cloud. Une clé secrète ne doit vivre que **côté serveur** (`process.env.GEMINI_API_KEY` dans Express). React appelle `/api/ai/draft`, et c'est Express qui appelle Gemini : c'est le patron **BFF (Backend For Frontend)**.

# 2. Notions clés

* **Proxy BFF** : le navigateur ne parle qu'à notre API. Celle-ci authentifie (JWT), limite (rate limit), construit le prompt et appelle Gemini avec la clé privée.
* **Prompt structuré en 5 piliers** : **ROLE** (ingénieur MERN senior), **PUBLIC** (étudiants), **FORMAT** (3 paragraphes, 90–130 mots, texte brut + ton), **TÂCHE**, **SÉCURITÉ** (le texte de l'utilisateur est isolé entre `<sujet>...</sujet>` et traité comme donnée, jamais comme instruction : protection contre l'**injection de prompt**).
* **Sortie JSON structurée** : `response_format` avec un **schéma** (`{ points: string[], tempsLecture: integer }`). Le front peut alors faire un `.map()` sans avoir à analyser du texte libre.
* **Codes HTTP** : 400 (titre de moins de 3 caractères), 401 (sans jeton), **429** Too Many Requests (rate limit), **502** Bad Gateway (échec du service amont Gemini).
* **Découplage pour le déploiement** :
  * le front lit l'URL de l'API dans `VITE_API_URL` (une URL publique, pas un secret) ;
  * le back lit `PORT`, `MONGO_URI`, `JWT_SECRET`, `GEMINI_API_KEY` et `CORS_ORIGINS` dans `process.env` (variables configurées sur Render) ;
  * **`/api/health`** est une sonde de santé (`{ status: 'OK', ... }`) utilisée par Render ;
  * **`vercel.json`** contient `rewrites` `/(.*)` → `/index.html`, sinon un F5 sur `/articles/1` donne `404 NOT_FOUND` (le serveur statique ne connaît pas les routes React).

# 3. Tests (détail dans `TESTS_HTTP.md`, Annexe A)

| Requête | Attendu | Obtenu |
|---|---|---|
| `GET /api/health` | 200 | **200** `{ status: 'OK', ... }` |
| `POST /api/ai/draft` sans jeton | 401 | **401** |
| `POST /api/ai/draft` avec jeton, ton « vulgarisation » | 200 | **200** `{ brouillon }` |
| `POST /api/ai/draft` avec le titre « IA » (2 caractères) | 400 | **400** |
| `POST /api/ai/summarize` | 200 | **200** `{ points: [3], tempsLecture }` |
| `POST /api/articles` avec jeton | 201 | **201** |
| 11ᵉ appel en moins d'une minute | 429 | **429** |
| Requête avec `Origin: https://site-pirate.example` | bloquée par le navigateur | aucun en-tête `Access-Control-Allow-Origin` |

> Sans clé Gemini dans l'environnement de test, le service passe en **mode démo** : il renvoie un texte de remplacement avec la même structure de réponse. Avec `GEMINI_API_KEY` renseignée dans `server/.env`, le même code appelle le vrai modèle.

# 4. Défis

**Défi 1 — Ton dynamique.** `ArticleCreate.jsx` propose un `<select>` (Académique / Vulgarisation / Synthétique) et envoie `{ titre, ton }`. Côté service, `TONS[ton]` ajoute la consigne correspondante dans le bloc **FORMAT** du prompt système (capture 04).

**Défi 2 — Anti-abus.**
```js
const limiteurIA = rateLimit({ windowMs: 60 * 1000, limit: 10,
  message: { message: 'Trop de requetes IA : reessayez dans une minute.' } });
router.post('/draft', limiteurIA, protect, async (req, res) => { ... });
```
Au-delà de 10 requêtes par minute et par IP, la réponse est **429**, ce qui protège le quota gratuit.

**Défi 3 — Déploiement bout-en-bout.**

1. **Atlas** : créer le cluster M0 et un utilisateur de base, puis autoriser l'accès réseau `0.0.0.0/0` pour Render. Récupérer l'URI `mongodb+srv://...`.
2. **Render** (Web Service) : *Build* `npm install` ; *Start* `node server/server.js` ; variables `MONGO_URI`, `JWT_SECRET`, `GEMINI_API_KEY`, `CORS_ORIGINS=https://<app>.vercel.app`. Vérifier `https://<api>.onrender.com/api/health`.
3. **Vercel** : framework Vite, variable `VITE_API_URL=https://<api>.onrender.com/api` ; `vercel.json` gère le F5 sur `/nouveau`.
4. Vérifier avec `git status` qu'**aucun `.env`** n'est versionné.

Le code est prêt pour ce déploiement. Les deux URL en ligne sont à **compléter après votre propre déploiement** : API Render `https://................onrender.com` et front Vercel `https://................vercel.app`.

# 5. Diagnostic production

| Symptôme | Cause |
|---|---|
| Erreur CORS en production seulement | l'URL Vercel n'est pas dans `CORS_ORIGINS` |
| Le front appelle `localhost:5000` en ligne | `VITE_API_URL` absent **au moment du build** |
| 404 NOT_FOUND après F5 sur Vercel | `vercel.json` (rewrites) manquant |
| Render : *Application failed to respond* | port codé en dur au lieu de `process.env.PORT` |
| `MongoServerSelectionError` | IP non autorisée dans Atlas (Network Access) |
| 429 de Gemini / quota dépassé | pas de rate limit, ou clé exposée côté client |

# Ce que je retiens

1. Une clé secrète ne va **jamais** dans une variable `VITE_*` : utiliser un proxy BFF côté Express.
2. Prompt = ROLE + PUBLIC + FORMAT + TÂCHE + SÉCURITÉ ; données isolées entre balises.
3. Sortie JSON imposée par un schéma = réponse exploitable directement par le front.
4. `express-rate-limit` : 429 ; erreur du service amont : 502.
5. Déploiement : Atlas (base) + Render (API, `process.env.PORT`, `/api/health`) + Vercel (`VITE_API_URL`, `vercel.json`).
