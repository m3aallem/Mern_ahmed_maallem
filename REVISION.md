---
title: "Guide de révision MERN — Tout reprendre depuis zéro"
subtitle: "Architecture, contrôleurs, routes, services, Axios, hooks, Redux… expliqués simplement — Séances 1 à 9"
author: "Ahmed Maallem — Groupe : 5ème DS G1"
---

# Comment utiliser ce guide

Ce guide part du principe que **tu as presque tout oublié**. Il reprend tout depuis le début, dans l'ordre logique :

1. **Chapitre 0** : les mots de base. Si un mot te bloque plus loin, reviens ici.
2. **Chapitre 1** : la grande image. Qui parle à qui, et dans quel ordre.
3. **Chapitres 2 à 6** : chaque pièce expliquée avec du code **commenté ligne par ligne**.
4. **Chapitre 7** : les **confusions classiques** (contrôleur, service, route, endpoint, Redux, hooks...).
5. **Chapitre 8** : les 9 séances résumées en quelques lignes chacune.
6. **Chapitre 9** : un quiz **progressif**, du plus facile au plus difficile, avec un corrigé expliqué.

> **Conseil.** Ne lis pas le code en diagonale. Pour chaque bloc, demande-toi : « dans quel **fichier** je suis ? qui **m'appelle** ? à qui je **réponds** ? ». C'est la clé de l'architecture.

# Chapitre 0 — Les mots de base

| Mot | Explication simple | Exemple |
|---|---|---|
| **Client** | Le programme qui **demande** quelque chose. Ici : le navigateur avec React. | Chrome qui affiche ton site |
| **Serveur** | Le programme qui **attend** des demandes et **répond**. Ici : Node.js + Express. | `node server.js` |
| **Port** | Le « numéro de porte » d'un programme sur l'ordinateur. | React : `5173`, Express : `5000` ou `3000` |
| **HTTP** | La « langue » que parlent le client et le serveur. | |
| **Requête** | Le message envoyé par le client : **méthode + URL** (+ éventuellement un corps). | `GET /api/articles` |
| **Réponse** | Le message renvoyé par le serveur : **code de statut + données**. | `200` + liste des articles |
| **Méthode HTTP** | Le **verbe** : ce qu'on veut faire. | `GET` lire, `POST` créer, `PUT` modifier, `DELETE` supprimer |
| **JSON** | Le format texte utilisé pour échanger les données. Il ressemble à un objet JavaScript. | `{ "title": "Bonjour", "id": 1 }` |
| **API** | L'ensemble des « guichets » qu'un serveur met à disposition. | L'API du blog |
| **Endpoint** | **Un** guichet précis de l'API = **une méthode + une URL**. | `POST /api/articles` |
| **Route** | Le **code Express** qui dit : « pour cet endpoint, exécute cette fonction ». | `router.post('/', createArticle)` |
| **Code de statut** | Un nombre qui résume le résultat. | `200` OK, `404` introuvable |
| **En-tête (header)** | Des informations en plus, à côté du corps. | `Authorization: Bearer <jeton>` |
| **Corps (body)** | Les données envoyées avec un `POST` ou un `PUT`. | `{ "title": "...", "content": "..." }` |
| **Base de données** | L'endroit où les données sont gardées **pour toujours** (même après redémarrage). | MongoDB |
| **Framework / bibliothèque** | Du code tout prêt pour aller plus vite. | Express (serveur), React (interface) |

**MERN** = **M**ongoDB (base de données) + **E**xpress (serveur web) + **R**eact (interface) + **N**ode.js (fait tourner JavaScript hors du navigateur). Tout est écrit en **JavaScript**, et les données voyagent en **JSON**.

# Chapitre 1 — La grande image

## 1.1 L'analogie du restaurant

Garde cette image en tête : **chaque mot du cours correspond à quelqu'un dans le restaurant**.

| Dans le restaurant | Dans MERN | Où dans le code ? |
|---|---|---|
| Le **client** assis à table | L'utilisateur devant son navigateur | |
| La **salle et le menu** (ce que le client voit) | **React** : les pages et les composants | `src/pages/`, `src/components/` |
| Le **serveur de salle** qui apporte la commande en cuisine | **Axios** : il envoie la requête HTTP | `src/services/api.js` |
| Le **bon de commande** | La **requête HTTP** (méthode + URL + corps) | |
| Le **vigile** qui vérifie le bracelet VIP | Le **middleware** `protect` | `middlewares/authMiddleware.js` |
| Le **bracelet VIP** | Le **jeton JWT** | stocké dans `localStorage` |
| Le **passe** qui oriente les bons vers le bon cuisinier | Les **routes** | `routes/articleRoutes.js` |
| Le **chef cuisinier** qui prépare le plat | Le **contrôleur** | `controllers/articleController.js` |
| Le **cahier de recettes** (forme exacte des plats) | Le **modèle / schéma** Mongoose | `models/articleModel.js` |
| Le **garde-manger** | **MongoDB** | sur ton PC ou sur Atlas |
| Le **plat servi** | La **réponse** JSON + code de statut | |
| Le **tableau des commandes** visible par toute la salle | Le **store Redux** | `src/redux/store.js` |

## 1.2 Le voyage complet d'un clic

Exemple : l'utilisateur clique sur **« Publier »** pour créer un article. Voici **tout** ce qui se passe, dans l'ordre :

```text
NAVIGATEUR (React, port 5173)
 1. pages/ArticleCreate.jsx : le bouton appelle handleSubmit()
 2. handleSubmit() appelle api.post('/articles', { titre, contenu })
 3. services/api.js (Axios) : l'intercepteur ajoute
    "Authorization: Bearer <jeton>", puis la requête part sur le réseau
            |
            |  POST http://localhost:5000/api/articles
            v
SERVEUR (Express, port 5000)
 4. server.js : express.json() lit le corps -> req.body
 5. server.js : app.use('/api/articles', articleRoutes) -> on va aux routes
 6. routes/articleRoutes.js : router.post('/', protect, createArticle)
 7. middlewares/authMiddleware.js : protect vérifie le jeton -> req.user
 8. controllers/articleController.js : createArticle()
      -> valide les données
      -> Article.create({...})  (modèle Mongoose)
            |
            v
BASE DE DONNÉES (MongoDB) : enregistre le document, renvoie un _id
            |
            v
 9. Le contrôleur répond : res.status(201).json(article)
10. Retour dans React : la réponse arrive dans "res.data"
11. ArticleCreate.jsx : navigate('/articles') -> la liste s'affiche
```

> **À retenir.** Une requête va **toujours** dans ce sens : composant → service (Axios) → réseau → `server.js` → route → (middleware) → contrôleur → modèle → MongoDB. La réponse refait le chemin à l'envers.

# Chapitre 2 — Le back-end (Express), fichier par fichier

## 2.1 L'arborescence et le rôle de chaque dossier

```text
mon-api/
├── .env                      # secrets (port, URI MongoDB, JWT_SECRET) - jamais sur GitHub
├── package.json              # nom du projet, dépendances, scripts (npm run dev)
└── src/
    ├── server.js             # point d'entrée : crée l'app, branche tout, démarre
    ├── config/db.js          # connexion à MongoDB
    ├── models/               # forme des données (schémas Mongoose)
    ├── routes/               # liste des endpoints : quelle URL -> quelle fonction
    ├── controllers/          # le travail réel de chaque endpoint
    ├── middlewares/          # contrôles exécutés AVANT le contrôleur (ex. : jeton)
    └── utils/                # petites fonctions réutilisables (ex. : validateurs)
```

| Fichier | Il répond à la question... | Il ne doit PAS... |
|---|---|---|
| `server.js` | « Comment l'application démarre et quels morceaux sont branchés ? » | contenir la logique métier |
| `routes/` | « Pour **cette URL** et **ce verbe**, quelle fonction appeler ? » | parler à la base de données |
| `controllers/` | « **Que faire** concrètement : lire, vérifier, enregistrer, répondre ? » | connaître l'URL complète |
| `models/` | « **À quoi ressemble** un article, quels champs sont obligatoires ? » | envoyer une réponse HTTP |
| `middlewares/` | « Ai-je **le droit** de continuer ? » | faire le travail métier |

C'est l'architecture **SoC** (*Separation of Concerns* = séparation des responsabilités, séance 2) : **chaque fichier a un seul métier**.

## 2.2 `server.js` : le chef d'orchestre

```js
require('dotenv').config();                 // 1. Lit le fichier .env et remplit process.env
const express = require('express');         // 2. Importe la bibliothèque Express
const connectDB = require('./config/db');   // 3. Importe notre fonction de connexion
const articleRoutes = require('./routes/articleRoutes'); // 4. Importe les routes articles
const userRoutes = require('./routes/userRoutes');

const app = express();                      // 5. Crée l'application (le serveur)

app.use(express.json());                    // 6. MIDDLEWARE GLOBAL : transforme le corps
                                            //    JSON reçu en objet JS dans req.body.
                                            //    Sans lui, req.body = undefined !

app.use('/api/articles', articleRoutes);    // 7. « Toute URL qui commence par
app.use('/api/users', userRoutes);          //    /api/articles -> va voir articleRoutes »

const PORT = process.env.PORT || 3000;      // 8. Port lu dans .env (sinon 3000)

connectDB(process.env.MONGODB_URI)          // 9. On se connecte D'ABORD à MongoDB...
  .then(() => app.listen(PORT, () =>        // 10. ...PUIS on ouvre la porte aux requêtes
    console.log(`Serveur sur http://localhost:${PORT}`)));
```

**`app.use(...)`** veut dire « utilise ceci pour les requêtes qui arrivent ». On peut lui passer un middleware (ligne 6) ou un routeur avec un préfixe (ligne 7).

## 2.3 `routes/articleRoutes.js` : l'aiguilleur

```js
const express = require('express');
const router = express.Router();            // Un « mini-serveur » réservé aux articles

// On importe les fonctions du contrôleur (le travail réel)
const {
  getAllArticles, getArticleById, createArticle, updateArticle, deleteArticle
} = require('../controllers/articleController');
const { protect } = require('../middlewares/authMiddleware');

// Les chemins ici sont RELATIFS au préfixe '/api/articles' donné dans server.js
router.get('/', getAllArticles);               // GET    /api/articles
router.get('/:id', getArticleById);            // GET    /api/articles/42
router.post('/', protect, createArticle);      // POST   /api/articles   (connecté)
router.put('/:id', protect, updateArticle);    // PUT    /api/articles/42 (connecté)
router.delete('/:id', protect, deleteArticle); // DELETE /api/articles/42 (connecté)

module.exports = router;                    // On exporte pour que server.js l'importe
```

* **`/:id`** : le `:` indique un **paramètre**. Dans `/api/articles/42`, on aura `req.params.id === "42"` (une **chaîne** !).
* **`router.post('/', protect, createArticle)`** : Express exécute les fonctions **dans l'ordre**. D'abord `protect` (le vigile), puis `createArticle` (le chef) si le vigile a dit `next()`.
* **Une route ne fait rien elle-même** : elle **aiguille** vers une fonction du contrôleur.

## 2.4 `controllers/articleController.js` : le chef cuisinier

```js
const Article = require('../models/articleModel');  // Le modèle pour parler à MongoDB

// GET /api/articles/:id  -> renvoyer UN article
const getArticleById = async (req, res) => {        // async : on va attendre MongoDB
  try {
    const article = await Article.findById(req.params.id); // cherche par _id
    if (!article) {                                  // rien trouvé ?
      return res.status(404).json({ message: 'Article introuvable' });
    }                                                // ^ "return" : on s'arrête ici !
    res.status(200).json(article);                   // trouvé : on renvoie l'article
  } catch (err) {                                    // un problème est survenu :
    if (err.name === 'CastError') {                  // id mal formé (ex. : "abc")
      return res.status(400).json({ message: 'Identifiant invalide' });
    }
    res.status(500).json({ message: err.message });  // erreur imprévue
  }
};

// POST /api/articles  -> créer un article
const createArticle = async (req, res) => {
  try {
    const { title, content } = req.body;             // données envoyées par le client
    if (!title || !content) {                        // validation simple
      return res.status(400).json({ message: 'title et content sont requis' });
    }
    const article = await Article.create({
      title,
      content,
      author: req.user._id                           // l'auteur vient du JETON (protect),
    });                                              // jamais de req.body (sécurité)
    res.status(201).json(article);                   // 201 = créé
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

module.exports = { getArticleById, createArticle /* , ... */ };
```

**Le modèle à retenir pour TOUS les contrôleurs :**

1. **Lire** l'entrée (`req.params`, `req.query`, `req.body`, `req.user`).
2. **Vérifier** (champs manquants → 400 ; introuvable → 404 ; interdit → 403).
3. **Agir** avec le modèle (`find`, `create`, `findByIdAndUpdate`, `findByIdAndDelete`).
4. **Répondre** : `res.status(code).json(données)`. **Une seule réponse** par requête, d'où les `return`.

**`req` et `res` :** `req` (*request*) = tout ce que le client a envoyé ; `res` (*response*) = l'outil pour répondre.

| Où se trouve la donnée ? | Exemple d'URL ou d'envoi | Comment la lire |
|---|---|---|
| Dans le **chemin** | `/api/articles/42` | `req.params.id` → `"42"` |
| Après le **?** | `/api/articles?author=Aya` | `req.query.author` → `"Aya"` |
| Dans le **corps** (POST/PUT) | `{ "title": "Hello" }` | `req.body.title` (nécessite `express.json()`) |
| Dans le **jeton** (après `protect`) | `Authorization: Bearer ...` | `req.user` |

## 2.5 `models/articleModel.js` : le cahier de recettes

```js
const mongoose = require('mongoose');

// 1. Le SCHÉMA = les règles : quels champs, quels types, quelles contraintes
const articleSchema = new mongoose.Schema({
  title:   { type: String, required: true, trim: true }, // obligatoire, sans espaces autour
  content: { type: String, required: true },
  category:{ type: String, enum: ['Tech', 'Science'], default: 'Tech' }, // valeurs permises
  author:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' } // lien vers un User
}, { timestamps: true });                     // ajoute createdAt et updatedAt tout seul

// 2. Le MODÈLE = l'outil construit à partir du schéma, avec les méthodes
//    find, findById, create... Il travaille dans la collection « articles ».
module.exports = mongoose.model('Article', articleSchema);
```

* **Schéma** = le plan (les règles). **Modèle** = l'outil qui applique le plan. **Document** = un article enregistré. **Collection** = l'ensemble des documents (comme une table SQL).
* **`ref: 'User'`** + **`.populate('author', 'name email')`** : dans la base, l'article garde seulement l'**identifiant** de l'auteur. `populate` va chercher l'utilisateur et le met à la place.

| Méthode du modèle | Rôle | Si rien n'est trouvé |
|---|---|---|
| `Article.find()` / `find({ category: 'Tech' })` | tous les documents (ou filtrés) | `[]` |
| `Article.findById(id)` | un seul document par son `_id` | `null` |
| `Article.create({...})` | créer et enregistrer | — |
| `Article.findByIdAndUpdate(id, data, { new: true })` | modifier (et renvoyer la nouvelle version) | `null` |
| `Article.findByIdAndDelete(id)` | supprimer | `null` |

## 2.6 `async` / `await` : pourquoi partout ?

Parler à MongoDB prend du **temps** (c'est un aller-retour réseau). JavaScript ne bloque pas : il renvoie une **Promesse**, c'est-à-dire « je te donnerai le résultat plus tard ».

* `await` = « attends le résultat avant de passer à la ligne suivante ».
* `await` ne marche **que** dans une fonction déclarée `async`.
* On entoure toujours d'un `try { ... } catch (err) { ... }` : si la base répond par une erreur, on la gère au lieu de faire planter le serveur.

## 2.7 Le middleware : le vigile

Un middleware est une fonction `(req, res, next)` exécutée **avant** le contrôleur. Elle a deux choix :

* tout va bien : elle appelle **`next()`**, et Express passe à la fonction suivante ;
* problème : elle **répond elle-même** (`401` ou `403`), et le contrôleur n'est jamais exécuté.

```js
const jwt = require('jsonwebtoken');
const User = require('../models/userModel');

const protect = async (req, res, next) => {
  const auth = req.headers.authorization;            // "Bearer eyJhbGciOi..."
  if (!auth || !auth.startsWith('Bearer ')) {        // pas de jeton du tout
    return res.status(401).json({ message: 'Non connecté' });
  }
  try {
    const token = auth.split(' ')[1];                // on garde la partie après "Bearer "
    const decoded = jwt.verify(token, process.env.JWT_SECRET); // vérifie la signature
    req.user = await User.findById(decoded.id).select('-password'); // qui est-ce ?
    next();                                          // c'est bon : on passe au contrôleur
  } catch (err) {
    return res.status(401).json({ message: 'Jeton invalide ou expiré' });
  }
};

const adminOnly = (req, res, next) => {              // à placer APRÈS protect
  if (req.user.role === 'admin') return next();
  return res.status(403).json({ message: 'Réservé aux administrateurs' });
};
```

`express.json()` est aussi un middleware (un middleware **global**, appliqué à toutes les requêtes).

## 2.8 `.env` : les secrets

```text
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/blogDB
JWT_SECRET=une_longue_phrase_secrete
```

On lit ces valeurs avec `process.env.NOM` après `require('dotenv').config()`. Le fichier `.env` est dans `.gitignore` : **il ne va jamais sur GitHub**. On publie seulement un `.env.example` sans les vraies valeurs.

# Chapitre 3 — Le front-end (React), pièce par pièce

## 3.1 Un composant = une fonction qui retourne du « HTML »

```jsx
// src/components/Bienvenue.jsx
function Bienvenue({ nom }) {          // { nom } : on récupère la prop "nom"
  return (
    <div className="carte">            {/* className et non class */}
      <h2>Bonjour {nom} !</h2>         {/* { } = on insère du JavaScript */}
    </div>
  );
}
export default Bienvenue;

// Utilisation ailleurs :  <Bienvenue nom="Ahmed" />
```

* Ce « HTML » dans le JavaScript s'appelle du **JSX**.
* Le nom d'un composant commence **toujours par une majuscule**.
* Les **props** sont les **paramètres** que le parent donne à l'enfant. L'enfant ne peut pas les modifier.

## 3.2 `useState` : la mémoire du composant

Problème : une variable normale (`let compteur = 0`) peut changer, mais **l'écran ne se met pas à jour**. React ne la surveille pas.

```jsx
import { useState } from 'react';

function Compteur() {
  const [count, setCount] = useState(0);
  //     ^valeur  ^fonction pour la changer   ^valeur de départ

  return (
    <div>
      <p>Valeur : {count}</p>
      <button onClick={() => setCount(count + 1)}>+1</button>
      {/* setCount change la valeur ET demande à React de redessiner */}
    </div>
  );
}
```

**Règle d'or : on ne modifie jamais un état directement.** On fabrique une **nouvelle** valeur :

```jsx
setListe([...liste, nouvelElement]);           // ajouter (et non liste.push !)
setListe(liste.filter(x => x.id !== id));      // supprimer
setUser({ ...user, nom: 'Ahmed' });            // modifier un champ d'un objet
setCount(prev => prev + 1);                    // quand on part de l'ancienne valeur
```

## 3.3 `useEffect` : « fais ceci à un moment précis »

Un **effet** est une action qui n'est pas de l'affichage : appeler l'API, lancer un minuteur, écrire dans `localStorage`, écouter le clavier...

```jsx
import { useEffect } from 'react';

useEffect(() => {
  // CE QUI S'EXÉCUTE
  const id = setInterval(() => console.log('tic'), 1000);

  return () => clearInterval(id);   // NETTOYAGE (optionnel) : quand le composant disparaît
}, []);                             // TABLEAU DE DÉPENDANCES : QUAND l'exécuter
```

| Tableau de dépendances | Quand l'effet s'exécute | Usage typique |
|---|---|---|
| `[]` | **une seule fois**, à l'apparition du composant | charger des données depuis l'API |
| `[id]` | à l'apparition, puis **chaque fois que `id` change** | recharger l'article quand l'URL change |
| *(rien)* | après **chaque** affichage | à éviter : risque de boucle infinie |

## 3.4 L'arborescence du front et le rôle de chaque dossier

```text
src/
├── main.jsx          # point d'entrée : affiche <App/> dans index.html
│                     #   + enveloppe avec <Provider> (Redux) et <BrowserRouter>
├── App.jsx           # la liste des PAGES (routes React)
├── layouts/          # le "cadre" commun : Navbar + <Outlet/> + Footer
├── pages/            # un fichier = un écran (Liste, Détail, Création, Login...)
├── components/       # morceaux réutilisables (Navbar, Card, ProtectedRoute...)
├── services/api.js   # TOUS les appels au serveur (Axios)
├── redux/            # l'état global : store.js + slices (authSlice, cartSlice)
└── context/          # l'état global "léger" (ThemeContext)
```

| Dossier | Question à laquelle il répond | Équivalent restaurant |
|---|---|---|
| `pages/` | « Quel **écran** voit l'utilisateur à cette URL ? » | une salle du restaurant |
| `components/` | « Quel **morceau** d'écran puis-je réutiliser ? » | la vaisselle, les chaises |
| `services/` | « **Comment parler** au serveur ? » | le serveur de salle |
| `redux/` | « Quelles données **toute** l'application doit-elle partager ? » | le tableau des commandes |
| `layouts/` | « Qu'est-ce qui reste **autour** de chaque page ? » | les murs et l'enseigne |

## 3.5 React Router : changer de page sans recharger

```jsx
// main.jsx
<BrowserRouter>  <App />  </BrowserRouter>       // active la navigation

// App.jsx
<Routes>
  <Route path="/" element={<RootLayout />}>      {/* cadre commun */}
    <Route index element={<Accueil />} />        {/* URL "/" */}
    <Route path="articles" element={<ArticleList />} />       {/* "/articles" */}
    <Route path="articles/:id" element={<ArticleDetail />} /> {/* "/articles/3" */}
    <Route path="*" element={<NotFound />} />    {/* toute autre URL : 404 */}
  </Route>
</Routes>

// layouts/RootLayout.jsx
<>
  <Navbar />
  <Outlet />        {/* ICI s'affiche la page qui correspond à l'URL */}
  <Footer />
</>
```

| Outil | Rôle |
|---|---|
| `<Link to="/articles">` | lien **sans rechargement** (jamais `<a href>`, qui efface tout l'état) |
| `<NavLink>` | comme `Link`, mais ajoute la classe `active` sur la page courante |
| `const { id } = useParams()` | lire le `:id` de l'URL (comme `req.params` côté serveur) |
| `const navigate = useNavigate()` | changer de page par le code : `navigate('/articles')`, `navigate(-1)` |
| `<Navigate to="/login" replace />` | redirection immédiate (dans le JSX) |

> **Attention.** Il y a **deux** sortes de routes ! Les **routes Express** (back) répondent à des requêtes HTTP avec du JSON. Les **routes React** (front) choisissent **quelle page afficher** selon l'URL du navigateur. Elles n'ont rien à voir entre elles.

## 3.6 Axios et le « service » `api.js`

**Axios** est la bibliothèque qui **envoie les requêtes HTTP** depuis React vers Express. Au lieu d'écrire l'adresse complète partout, on crée **une seule fois** un client configuré dans `services/api.js` :

```js
// src/services/api.js
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api'     // l'adresse de base du serveur Express
});

export default api;
```

Ensuite, dans n'importe quelle page :

| Je veux... | J'écris dans React | Ce qui part sur le réseau | Ce qu'Express exécute |
|---|---|---|---|
| la liste | `api.get('/articles')` | `GET /api/articles` | `router.get('/', getAllArticles)` |
| un article | `api.get('/articles/3')` | `GET /api/articles/3` | `router.get('/:id', getArticleById)` |
| créer | `api.post('/articles', { titre })` | `POST /api/articles` + corps | `router.post('/', protect, createArticle)` |
| supprimer | `api.delete('/articles/3')` | `DELETE /api/articles/3` | `router.delete('/:id', protect, deleteArticle)` |

* La réponse est dans **`res.data`** (Axios a déjà converti le JSON).
* Si le serveur répond 4xx ou 5xx, Axios **lance une erreur**, qu'on attrape dans un `catch`.

## 3.7 Charger des données : le modèle « chargement / erreur / données »

C'est **LE** code le plus important du front. À savoir écrire par cœur :

```jsx
import { useState, useEffect } from 'react';
import api from '../services/api';

export default function ArticleList() {
  const [articles, setArticles] = useState([]);   // les DONNÉES (tableau vide au départ)
  const [loading, setLoading] = useState(true);   // est-ce que ça CHARGE ?
  const [error, setError] = useState(null);       // y a-t-il une ERREUR ?

  useEffect(() => {                               // à l'apparition de la page...
    async function charger() {                    // (useEffect ne peut pas être async,
      try {                                       //  alors on crée une fonction dedans)
        const res = await api.get('/articles');   // 1. on demande au serveur
        setArticles(res.data);                    // 2. on range la réponse
      } catch (err) {
        setError('Serveur injoignable');          // 3. en cas d'échec
      } finally {
        setLoading(false);                        // 4. dans tous les cas : fini de charger
      }
    }
    charger();
  }, []);                                         // [] : une seule fois

  if (loading) return <p>Chargement...</p>;       // affichage selon la situation
  if (error) return <p>Erreur : {error}</p>;
  return (
    <ul>
      {articles.map(a => <li key={a.id}>{a.titre}</li>)}
    </ul>                                         // key : identifiant unique obligatoire
  );
}
```

# Chapitre 4 — Redux sans douleur

## 4.1 Pourquoi Redux ?

Avec `useState`, chaque composant a **sa propre** mémoire. Mais le **panier** doit être lu par la Navbar (le badge), par la liste des produits (le bouton « Ajouter ») et par la page Panier. Faire passer les données de parent en enfant à travers 5 niveaux s'appelle le **prop drilling**, et c'est pénible.

**Solution : une mémoire centrale unique, le *store*.** N'importe quel composant peut **lire** dedans ou **demander une modification**.

## 4.2 Les 6 mots de Redux, avec l'analogie du tableau des commandes

| Mot | Analogie | En code |
|---|---|---|
| **Store** | le grand tableau visible par tout le restaurant | `configureStore({ reducer: { cart: cartReducer } })` |
| **Slice** | une **rubrique** du tableau (« Panier », « Utilisateur ») | `createSlice({ name: 'cart', ... })` |
| **State** | ce qui est écrit sur le tableau en ce moment | `{ items: [...], totalCount: 3 }` |
| **Action** | un **bon de demande** (« ajouter un clavier ») | `{ type: 'cart/addItem', payload: produit }` |
| **Dispatch** | **déposer** le bon de demande | `dispatch(addItem(produit))` |
| **Reducer** | l'**employé** qui lit le bon et met à jour le tableau | la fonction `addItem: (state, action) => {...}` |
| **Selector** | **regarder** une partie du tableau | `useSelector(state => state.cart.totalCount)` |

**Le circuit, toujours dans le même sens :**

```text
clic -> dispatch(action) -> reducer modifie le state -> store mis à jour
     -> les composants qui lisent cette donnée (useSelector) se redessinent
```

## 4.3 Le code complet en 4 fichiers

**Fichier 1 : la slice** (`src/redux/cartSlice.js`)
```js
import { createSlice } from '@reduxjs/toolkit';

const cartSlice = createSlice({
  name: 'cart',                                // nom de la rubrique
  initialState: { items: [], totalCount: 0 },  // contenu au démarrage
  reducers: {                                  // les opérations possibles :
    addItem: (state, action) => {              // action.payload = le produit envoyé
      const existant = state.items.find(i => i.id === action.payload.id);
      if (existant) {
        existant.quantity += 1;                // déjà là : +1 en quantité
      } else {
        state.items.push({ ...action.payload, quantity: 1 }); // nouveau produit
      }
      state.totalCount += 1;
    },
    clearCart: (state) => {
      state.items = [];
      state.totalCount = 0;
    }
  }
});

export const { addItem, clearCart } = cartSlice.actions; // les "bons de demande"
export default cartSlice.reducer;                         // l'"employé"
```

> **Mais on ne devait pas modifier l'état directement ?** Dans un reducer de `createSlice`, c'est **autorisé**. La bibliothèque **Immer** fabrique la copie à ta place. **Partout ailleurs** (par exemple avec `useState`), c'est interdit.

**Fichier 2 : le store** (`src/redux/store.js`)
```js
import { configureStore } from '@reduxjs/toolkit';
import cartReducer from './cartSlice';

export const store = configureStore({
  reducer: { cart: cartReducer }   // state.cart sera géré par cartReducer
});
```

**Fichier 3 : brancher le store sur l'application** (`src/main.jsx`)
```jsx
import { Provider } from 'react-redux';
import { store } from './redux/store';

ReactDOM.createRoot(document.getElementById('root')).render(
  <Provider store={store}>      {/* sans ça : erreur "could not find react-redux context" */}
    <App />
  </Provider>
);
```

**Fichier 4 : utiliser le store dans un composant**
```jsx
import { useSelector, useDispatch } from 'react-redux';
import { addItem } from '../redux/cartSlice';

function ProduitCarte({ produit }) {
  const total = useSelector(state => state.cart.totalCount); // LIRE
  const dispatch = useDispatch();                            // pour ÉCRIRE

  return (
    <button onClick={() => dispatch(addItem(produit))}>      {/* envoyer l'action */}
      Ajouter (panier : {total})
    </button>
  );
}
```

## 4.4 Et `useContext` ?

C'est une version **plus simple** du partage, intégrée à React. On l'utilise pour les données qui changent **rarement** (le thème clair ou sombre, la langue). À chaque changement, **tous** les composants qui l'utilisent se redessinent. Pour le panier (qui change souvent), on préfère Redux.

```jsx
const ThemeContext = createContext();                  // 1. créer
<ThemeContext.Provider value={{ theme, toggleTheme }}> // 2. fournir (en haut)
const { theme } = useContext(ThemeContext);            // 3. lire (n'importe où dessous)
```

# Chapitre 5 — Tous les hooks dans un seul tableau

Un **hook** est une fonction de React qui commence par `use`. On ne l'appelle **que dans un composant** (ou dans un autre hook), jamais dans un `if`, et jamais dans un fichier normal comme `api.js`.

| Hook | Vient de | Sert à | Exemple |
|---|---|---|---|
| `useState` | `react` | mémoire locale d'un composant | `const [n, setN] = useState(0)` |
| `useEffect` | `react` | action à un moment donné (appel API, minuteur) | `useEffect(() => {...}, [])` |
| `useContext` | `react` | lire un contexte (thème) | `useContext(ThemeContext)` |
| `useSelector` | `react-redux` | **lire** le store Redux | `useSelector(s => s.auth.user)` |
| `useDispatch` | `react-redux` | **envoyer** une action Redux | `dispatch(logout())` |
| `useParams` | `react-router-dom` | lire `:id` dans l'URL | `const { id } = useParams()` |
| `useNavigate` | `react-router-dom` | changer de page par le code | `navigate('/login')` |
| `useTheme` *(le nôtre)* | `ThemeContext.jsx` | raccourci pour `useContext(ThemeContext)` | `const { theme } = useTheme()` |

# Chapitre 6 — L'authentification de bout en bout (S4 + S8)

## 6.1 Les deux outils

* **bcrypt** : transforme le mot de passe en **empreinte illisible** (un *hash*) avant de l'enregistrer. On ne peut pas revenir en arrière. À la connexion, `bcrypt.compare(motSaisi, hashEnBase)` dit si c'est le bon.
* **JWT** (JSON Web Token) : un **bracelet VIP** donné après la connexion. Il contient `{ id, role }` et une **signature** que seul le serveur sait fabriquer (grâce à `JWT_SECRET`). Le client le renvoie à chaque requête dans l'en-tête `Authorization: Bearer <jeton>`.

## 6.2 Le scénario complet

```text
A. INSCRIPTION / CONNEXION
 1. Login.jsx : api.post('/auth/login', { email, password })
 2. Express (contrôleur login) :
      - cherche l'utilisateur par email
      - bcrypt.compare(password, user.password) ?  non -> 401
      - oui -> jwt.sign({ id, role }, JWT_SECRET, { expiresIn: '1d' })
      - répond 200 { token, user }
 3. Login.jsx : dispatch(loginSuccess({ token, user }))
 4. authSlice : met { token, user } dans le store ET dans localStorage
                (localStorage = survit au F5)

B. REQUÊTES SUIVANTES
 5. api.js (intercepteur) : ajoute automatiquement
      Authorization: Bearer <token>  à CHAQUE requête
 6. Express : protect -> jwt.verify(token, JWT_SECRET) -> req.user -> next()
 7. Contrôleur : utilise req.user (ex. : auteur de l'article)

C. PROTECTION DES PAGES
 8. <ProtectedRoute> : si pas de user dans Redux -> <Navigate to="/login" />

D. DÉCONNEXION
 9. dispatch(logout()) : vide le store et localStorage
```

## 6.3 Le code front, expliqué

```js
// src/redux/authSlice.js
const initialState = {
  user: JSON.parse(localStorage.getItem('user')) || null, // relu au démarrage (F5)
  token: localStorage.getItem('token') || null
};
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginSuccess: (state, action) => {                // payload = { token, user }
      state.token = action.payload.token;
      state.user = action.payload.user;
      localStorage.setItem('token', action.payload.token);
      localStorage.setItem('user', JSON.stringify(action.payload.user)); // texte seulement !
    },
    logout: (state) => {
      state.token = null;
      state.user = null;
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  }
});
```

```js
// src/services/api.js : l'INTERCEPTEUR = un contrôle automatique sur chaque requête
api.interceptors.request.use((config) => {
  const token = store.getState().auth.token;   // pas de useSelector : ce n'est pas un composant
  if (token) {
    config.headers.Authorization = `Bearer ${token}`; // on colle le bracelet VIP
  }
  return config;                               // OBLIGATOIRE, sinon la requête est perdue
});
```

```jsx
// src/components/ProtectedRoute.jsx
export default function ProtectedRoute({ children }) {
  const user = useSelector(state => state.auth.user);
  if (!user) return <Navigate to="/login" replace />; // pas connecté : vers /login
  return children;                                    // connecté : on affiche la page
}
// Utilisation dans App.jsx :
// <Route path="nouveau" element={<ProtectedRoute><ArticleCreate /></ProtectedRoute>} />
```

> **Sécurité.** Cacher un bouton dans React, c'est du **confort**. La **vraie** sécurité, c'est `protect` sur le serveur. Un utilisateur peut modifier `localStorage`, mais il ne peut pas fabriquer un jeton valide sans `JWT_SECRET`.

## 6.4 401 ou 403 ?

* **401 Unauthorized** = « **Je ne sais pas qui tu es** » (pas de jeton, jeton faux ou expiré, mauvais mot de passe).
* **403 Forbidden** = « **Je sais qui tu es, mais tu n'as pas le droit** » (un `user` qui veut faire une action d'`admin`).

# Chapitre 7 — « Je confonds... » : les différences expliquées

## 7.1 Route, contrôleur, middleware, service, modèle

| | **Route** | **Middleware** | **Contrôleur** | **Modèle** | **Service** |
|---|---|---|---|---|---|
| Côté | back | back | back | back | **front ET back** |
| Rôle | aiguiller une URL vers une fonction | contrôler **avant** | faire le **travail** et **répondre** | décrire et accéder aux données | regrouper du code d'accès à « quelque chose d'extérieur » |
| Exemple | `router.get('/:id', getArticleById)` | `protect`, `express.json()` | `getArticleById(req, res)` | `Article.findById()` | `api.js` (Axios), `geminiService.js` |
| Répond au client ? | non | seulement en cas de refus | **oui** | non | non |

**Le mot « service » a deux sens dans le cours :**

* **front** : `src/services/api.js` = le **client Axios** qui appelle **notre** serveur Express ;
* **back (S9)** : `server/services/geminiService.js` = le code qui appelle **un serveur extérieur** (Gemini).

Dans les deux cas, un **service = « le code qui parle à quelqu'un d'autre »**. Il ne répond jamais directement au client.

## 7.2 URL, endpoint, route

* **URL** : l'adresse : `http://localhost:5000/api/articles/3`.
* **Endpoint** : une **méthode + un chemin** proposé par l'API : `DELETE /api/articles/:id`.
* **Route** : le **code Express** qui implémente cet endpoint : `router.delete('/:id', protect, deleteArticle)`.

## 7.3 Express ou Axios ?

* **Express** est **sur le serveur** : il **reçoit** les requêtes et répond (`res.json`).
* **Axios** est **dans le navigateur** : il **envoie** les requêtes et reçoit la réponse (`res.data`).
* `fetch` est l'équivalent intégré au navigateur. Axios est plus pratique : JSON automatique, erreurs automatiques pour les 4xx et 5xx, `baseURL`, intercepteurs.

## 7.4 Où ranger une donnée ?

| Outil | Durée de vie | Visible par | Exemple |
|---|---|---|---|
| `useState` | tant que le composant est affiché | **un** composant | le texte d'un champ, un compteur |
| Props | — | le parent la donne à l'enfant | `<Carte titre="..." />` |
| `useContext` | tant que l'application est ouverte | toute l'application | thème clair ou sombre |
| **Redux** | tant que l'application est ouverte | toute l'application | panier, utilisateur connecté |
| `localStorage` | **toujours** (même après F5 ou fermeture) | le navigateur | jeton, panier sauvegardé |
| **MongoDB** | **toujours**, sur le serveur | tous les utilisateurs | articles, comptes |

## 7.5 Les « paramètres » : back ou front ?

| Back (Express) | Front (React) | Exemple |
|---|---|---|
| `req.params.id` | `useParams().id` | `/articles/3` → `"3"` |
| `req.query.author` | (`useSearchParams`, hors programme) | `?author=Aya` |
| `req.body` | 2ᵉ argument d'`api.post(url, données)` | `{ titre: '...' }` |

## 7.6 Reducer ou contrôleur ?

Les deux contiennent de la « logique », mais :

* le **contrôleur** est **côté serveur** : il reçoit une requête HTTP et répond en JSON ;
* le **reducer** est **côté navigateur** : il reçoit une **action** Redux et met à jour le **store**. Il ne fait **jamais** d'appel réseau.

## 7.7 Schéma, modèle, document, collection

**Schéma** (les règles) → **Modèle** (l'outil qui applique les règles et parle à la base) → **Document** (un enregistrement, avec son `_id`) → rangé dans une **Collection** (`articles`).

# Chapitre 8 — Les 9 séances en résumé

| Séance | En une phrase | Fichier clé | Le piège n°1 |
|---|---|---|---|
| **S1** Express | Un serveur qui répond à `GET` et `POST` | `server.js` | `req.params.id` est une **chaîne** : utiliser `Number()` |
| **S2** SoC | Ranger le code : routes / contrôleurs / utils | `routes/`, `controllers/` | Les chemins du routeur sont **relatifs** au préfixe |
| **S3** MongoDB | Données permanentes avec des schémas Mongoose | `models/` | Oublier `await`, ou ne pas gérer `CastError` (400) |
| **S4** JWT | Hacher les mots de passe, jetons, `protect` | `authMiddleware.js` | Confondre 401 et 403 |
| **S5** React | Composants, `useState`, `useEffect` | `Counter.jsx` | Modifier l'état directement (`push`) |
| **S6** Redux | État partagé : store, slice, dispatch, selector | `cartSlice.js` | Oublier `<Provider>` |
| **S7** Router + Axios | Plusieurs pages + appels au serveur | `App.jsx`, `api.js` | `<a href>` au lieu de `<Link>` ; erreur CORS |
| **S8** Auth front | Connexion dans Redux, intercepteur, page protégée | `authSlice.js`, `api.js` | `return config` oublié dans l'intercepteur |
| **S9** IA + cloud | Gemini via le serveur, déploiement | `geminiService.js`, `vercel.json` | Mettre la clé dans `VITE_...` (elle devient publique) |

**Deux notions transversales :**

* **CORS** : React (port 5173) et Express (port 5000) sont deux « origines » différentes. Par sécurité, le navigateur bloque la réponse **sauf** si Express l'autorise avec `app.use(cors({ origin: 'http://localhost:5173' }))`. Cela se règle **côté serveur**.
* **Codes à connaître** : 200 OK · 201 créé · 400 données invalides · 401 non connecté · 403 interdit · 404 introuvable · 409 doublon · 429 trop de requêtes · 500 erreur serveur.

# Chapitre 9 — Quiz progressif

> Réponds sur une feuille **avant** de regarder le corrigé. Si tu bloques, relis le chapitre indiqué entre crochets.

## Niveau 1 — Vocabulaire [chap. 0 et 1]

1. Qui envoie la requête : React ou Express ?
2. Que veut dire « endpoint » ? Donne un exemple.
3. Quelle méthode HTTP pour **créer** ? Pour **supprimer** ?
4. Que signifie le code **404** ? Le code **201** ?
5. Dans quel format les données voyagent-elles entre React et Express ?

## Niveau 2 — « Dans quel fichier ? » [chap. 2, 3 et 7]

6. Où écris-tu `Article.findById(req.params.id)` ?
7. Où écris-tu `router.get('/:id', getArticleById)` ?
8. Où écris-tu `axios.create({ baseURL: ... })` ?
9. Où écris-tu `app.use(express.json())` ?
10. Où vérifies-tu le jeton JWT côté serveur ?
11. Où écris-tu le reducer `addItem` ?
12. Où places-tu `<Provider store={store}>` ?
13. Où définis-tu le champ `title: { type: String, required: true }` ?

## Niveau 3 — Lire du code

14. Que renvoie le serveur ? (méthode, URL, code)
```js
app.use('/api/users', userRoutes);
// userRoutes.js :
router.get('/:id', getUserById);
// requête reçue : GET /api/users/abc  (et "abc" n'est pas un ObjectId valide)
```

15. Pourquoi l'écran ne change-t-il pas ?
```jsx
let n = 0;
<button onClick={() => { n = n + 1; }}>{n}</button>
```

16. Combien de fois cet effet s'exécute-t-il ?
```jsx
useEffect(() => { console.log('chargé'); }, []);
```

17. Que se passe-t-il si on enlève `next()` dans `protect` ?

18. Quelle est l'erreur ?
```jsx
<button onClick={() => dispatch(addItem)}>Ajouter</button>
```

19. Ce code React affiche « Chargement... » pour toujours. Pourquoi ?
```jsx
try { const res = await api.get('/articles'); setArticles(res.data); }
catch (e) { setError('Erreur'); }
// pas de finally, pas de setLoading(false)
```

## Niveau 4 — Écrire du code

20. Écris le contrôleur `deleteArticle` (Mongoose) : 404 si introuvable, sinon 200 avec un message.
21. Écris la route qui branche ce contrôleur, réservée aux utilisateurs connectés.
22. Dans React, écris la fonction `supprimer` qui appelle l'API puis renvoie vers `/articles`.
23. Écris une slice `counterSlice` avec `increment` et `reset`.
24. Écris le composant `ProtectedRoute`.

# Corrigé expliqué

**Niveau 1**

1. **React**, avec Axios. Express **reçoit** la requête et répond.
2. Un **guichet** de l'API = une méthode + un chemin. Exemple : `GET /api/articles`.
3. `POST` pour créer, `DELETE` pour supprimer.
4. 404 = ressource **introuvable** ; 201 = ressource **créée**.
5. En **JSON**.

**Niveau 2**

6. Dans le **contrôleur** (`controllers/articleController.js`).
7. Dans le fichier de **routes** (`routes/articleRoutes.js`).
8. Dans le **service front** `src/services/api.js`.
9. Dans **`server.js`**, **avant** les routes.
10. Dans le **middleware** `protect` (`middlewares/authMiddleware.js`).
11. Dans la **slice** `src/redux/cartSlice.js`.
12. Dans **`src/main.jsx`**, autour de `<App />`.
13. Dans le **modèle** (le schéma) `models/articleModel.js`.

**Niveau 3**

14. Le préfixe `/api/users` + `/:id` correspond. `getUserById` exécute `findById('abc')`, qui lance une **`CastError`** : le `catch` répond **400** (identifiant invalide).
15. `n` est une variable normale : React ne la surveille pas, donc rien n'est redessiné. Il faut `const [n, setN] = useState(0)` et `setN(n + 1)`.
16. **Une seule fois**, quand le composant apparaît (`[]`).
17. La requête **reste bloquée** : ni le contrôleur ni une réponse ne sont exécutés. Le client attend jusqu'au délai d'expiration.
18. `addItem` est la **fabrique** d'actions : il faut l'**appeler** avec le produit, `dispatch(addItem(produit))`.
19. `loading` reste à `true` : il faut `finally { setLoading(false); }`.

**Niveau 4**

```js
// 20. controllers/articleController.js
const deleteArticle = async (req, res) => {
  try {
    const article = await Article.findByIdAndDelete(req.params.id);
    if (!article) return res.status(404).json({ message: 'Article introuvable' });
    res.status(200).json({ message: 'Article supprimé' });
  } catch (err) {
    if (err.name === 'CastError') return res.status(400).json({ message: 'Id invalide' });
    res.status(500).json({ message: err.message });
  }
};

// 21. routes/articleRoutes.js
router.delete('/:id', protect, deleteArticle);
```

```jsx
// 22. pages/ArticleDetail.jsx
const { id } = useParams();
const navigate = useNavigate();
const supprimer = async () => {
  try {
    await api.delete(`/articles/${id}`);   // DELETE /api/articles/:id (jeton ajouté
    navigate('/articles');                 //   automatiquement par l'intercepteur)
  } catch (err) {
    alert('Suppression impossible');
  }
};
// <button onClick={supprimer}>Supprimer</button>
```

```js
// 23. redux/counterSlice.js
const counterSlice = createSlice({
  name: 'counter',
  initialState: { value: 0 },
  reducers: {
    increment: (state) => { state.value += 1; },
    reset: (state) => { state.value = 0; }
  }
});
export const { increment, reset } = counterSlice.actions;
export default counterSlice.reducer;
```

```jsx
// 24. components/ProtectedRoute.jsx
export default function ProtectedRoute({ children }) {
  const user = useSelector(state => state.auth.user);
  if (!user) return <Navigate to="/login" replace />;
  return children;
}
```

# Plan de révision pour ce soir

| Durée | Quoi |
|---|---|
| 30 min | Chapitres 0 et 1 : redessine **de mémoire** le voyage d'un clic (§ 1.2) sur une feuille |
| 45 min | Chapitre 2 : recopie à la main un contrôleur complet et une route |
| 45 min | Chapitres 3 et 5 : recopie le modèle chargement / erreur / données (§ 3.7) |
| 30 min | Chapitre 4 : récite les 6 mots de Redux et les 4 fichiers |
| 20 min | Chapitres 6 et 7 : le scénario de connexion et le tableau des confusions |
| 30 min | Quiz (chapitre 9), puis corrige |
| 15 min | Survole l'**aide-mémoire rapide** (`REVISION_RAPIDE.md`) pour les détails par séance |

**La phrase à retenir :** *« Le composant appelle le service (Axios), la requête arrive dans server.js, la route aiguille, le middleware contrôle, le contrôleur travaille avec le modèle, et la réponse revient dans res.data. »*
