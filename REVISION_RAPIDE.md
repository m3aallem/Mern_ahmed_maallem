---
title: "Aide-mémoire rapide — Test technique MERN (Séances 1 à 9)"
subtitle: "Guide complet, pièges classiques et quiz corrigé — École Polytechnique de Sousse — 2026-2027"
author: "Ahmed Maallem — Groupe : 5ème DS G1"
---

# Mode d'emploi

1. Lire la **carte mentale** et l'**aide-mémoire des codes HTTP** : c'est le fil rouge du cours.
2. Pour chaque séance, retenir les **concepts**, savoir **écrire le code clé de mémoire** et connaître les **pièges**.
3. Faire le **quiz** (partie 3) **sans regarder les réponses**, puis corriger. Revoir chaque erreur dans la séance concernée.
4. La veille : relire uniquement les sections « Pièges » et « Ce que je retiens » des comptes-rendus.

# Partie 1 — Vue d'ensemble

## 1.1 Carte mentale du projet fil rouge (blog MERN)

| Couche | Rôle | Séances |
|---|---|---|
| **Navigateur** : React + Vite (port 5173) | Interface, état, navigation | S5 hooks → S6 Context/Redux → S7 Router + Axios → S8 auth (authSlice, intercepteur, ProtectedRoute) |
| ⇅ HTTP + JSON, `Authorization: Bearer <JWT>`, CORS | Échanges client/serveur | S1, S7, S8 |
| **API** : Node.js + Express (port 3000/5000) | Routes, logique, sécurité | S1 routes → S2 SoC (routes/controllers) → S4 bcrypt + JWT + protect/adminOnly |
| ⇅ Mongoose | Accès aux données | S3 |
| **MongoDB** (local ou Atlas) | Persistance des documents | S3, S4 |
| **Cloud & IA** | Proxy BFF Gemini, déploiement Atlas / Render / Vercel | S9 |

**M**ongoDB (base de documents) · **E**xpress (framework HTTP) · **R**eact (interface) · **N**ode.js (exécution de JavaScript côté serveur). Une seule langue, JavaScript, et un seul format d'échange, JSON.

## 1.2 Aide-mémoire des codes HTTP

| Code | Nom | Quand ? (exemple du cours) |
|---|---|---|
| **200** | OK | Lecture, modification ou suppression réussie |
| **201** | Created | `POST` qui crée une ressource (article, utilisateur, inscription) |
| **400** | Bad Request | Champ manquant, `ValidationError`, `CastError` (id mal formé), titre IA trop court |
| **401** | Unauthorized | **Non authentifié** : pas de jeton, jeton invalide ou expiré, mauvais identifiants |
| **403** | Forbidden | **Authentifié mais pas autorisé** : user sur une route admin, pas propriétaire |
| **404** | Not Found | Ressource absente (`find` → `undefined`, `findById` → `null`), route inconnue |
| **409** | Conflict | Doublon (email déjà utilisé, erreur Mongo `11000`) |
| **429** | Too Many Requests | `express-rate-limit` dépassé (S9) |
| **500** | Internal Server Error | Erreur imprévue côté serveur (`catch` générique) |
| **502** | Bad Gateway | Le service amont (Gemini) a échoué |

Familles : 2xx = succès · 4xx = erreur **du client** · 5xx = erreur **du serveur**.

## 1.3 CRUD ↔ HTTP ↔ Mongoose

| CRUD | HTTP | Route | Express (tableau) | Mongoose | Code |
|---|---|---|---|---|---|
| Create | POST | `/api/articles` | `push` | `Article.create(body)` | 201 |
| Read (tous) | GET | `/api/articles` | `filter` | `Article.find(filtre)` | 200 |
| Read (un) | GET | `/api/articles/:id` | `find` | `Article.findById(id)` | 200 / 404 |
| Update | PUT | `/api/articles/:id` | `findIndex` | `findByIdAndUpdate(id, body, { new: true, runValidators: true })` | 200 / 404 |
| Delete | DELETE | `/api/articles/:id` | `filter` / `splice` | `findByIdAndDelete(id)` | 200 / 404 |

# Partie 2 — Séance par séance

## S1 — Express, premier serveur

**Concepts.**

* Node.js est **mono-thread mais non bloquant** (boucle d'événements).
* `package.json` (`npm init -y`), script `"dev": "node --watch server.js"`.
* Une route = méthode + chemin + gestionnaire `(req, res) => {}`.
* Les 3 sources de données : `req.params` (`/articles/:id`), `req.query` (`?author=Aya`), `req.body` (corps JSON, nécessite `app.use(express.json())`).
* Ordre d'exécution : **synchrone → promesses (micro-tâches) → timers** (`setTimeout(fn, 0)` passe après `Promise.resolve().then(...)`).
* JS moderne : fonctions fléchées, déstructuration (`const { nom, prix } = p`), spread (`[...arr, x]`, `{ ...obj, k: v }`), template literals, `map`/`filter`/`find`/`some`/`findIndex`/`reduce`.

**Code à savoir écrire.**
```js
const express = require('express');
const app = express();
app.use(express.json());                       // AVANT les routes

let articles = [{ id: 1, title: 'Intro', author: 'Aya' }];

app.get('/api/articles', (req, res) => {
  const { author } = req.query;                // une SEULE route gère avec ou sans filtre
  const result = author ? articles.filter(a => a.author === author) : articles;
  res.status(200).json({ total: result.length, articles: result });
});

app.get('/api/articles/:id', (req, res) => {
  const id = Number(req.params.id);            // l'URL donne toujours une chaîne !
  const article = articles.find(a => a.id === id);
  if (!article) return res.status(404).json({ error: `Article ${id} introuvable` });
  res.status(200).json(article);
});

app.post('/api/articles', (req, res) => {
  const { title, author } = req.body;
  if (!title || !author) return res.status(400).json({ error: 'title et author requis' });
  const nouvel = { id: articles.length + 1, title, author };
  articles.push(nouvel);
  res.status(201).json(nouvel);
});

app.listen(3000, () => console.log('http://localhost:3000'));
```

**Pièges.**

* `req.params.id` est une **chaîne** : `"2" === 2` est faux, ce qui donne un 404 injustifié.
* Oublier `return` avant `res.status(404)...` provoque l'erreur *Cannot set headers after they are sent*.
* `express.json()` absent ou placé après les routes : `req.body` vaut `undefined`.
* **Deux routes identiques** (`GET /api/articles` ×2) : seule la **première** est exécutée.
* Les données en RAM sont perdues au redémarrage, d'où MongoDB à partir de S3.

## S2 — Architecture SoC (routes / controllers)

**Concepts.**

* *Separation of Concerns* : `server.js` (configuration et montage), `routes/` (aiguillage), `controllers/` (logique), `utils/` (fonctions réutilisables).
* `express.Router()` = mini-application ; `app.use('/api/articles', router)` ; les chemins du routeur sont **relatifs** au préfixe.
* CommonJS : `module.exports = { a, b }` / `const { a } = require('./x')`. ES Modules (S7 à S9) : `export` / `import`.
* La refactorisation ne change **rien** pour le client : même URL, même JSON.

```js
// routes/articleRoutes.js
const router = require('express').Router();
const { getAll, getById, create, update, remove } = require('../controllers/articleController');
router.route('/').get(getAll).post(create);
router.route('/:id').get(getById).put(update).delete(remove);
module.exports = router;

// controllers/articleController.js (extrait)
const update = (req, res) => {
  const index = articles.findIndex(a => a.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ error: 'Introuvable' });
  articles[index] = { ...articles[index], ...req.body };
  res.status(200).json(articles[index]);
};
```

**Pièges.**

* Écrire `router.get('/api/articles/:id')` dans un routeur monté sur `/api/articles` donne le chemin `/api/articles/api/articles/:id`.
* `findIndex` renvoie **-1** (et pas `undefined`) quand rien n'est trouvé.
* Oublier `module.exports` donne *Route.get() requires a callback function but got a [object Undefined]*.

## S3 — MongoDB & Mongoose

**Concepts.**

* Document BSON avec un `_id` (ObjectId, **24 caractères hexadécimaux**).
* **Schéma → Modèle → Document**. Validateurs : `required`, `unique`, `trim`, `lowercase`, `match`, `min`/`max`, `minlength`/`maxlength`, `enum`, `default`, et `{ timestamps: true }`.
* Relation 1:N par référence : `author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }`, puis `.populate('author', 'name email')`.
* Toute requête est **asynchrone** : `async/await` + `try/catch`.
* `.env` + `dotenv` ; on démarre le serveur **après** `await mongoose.connect(uri)`.

```js
const userSchema = new mongoose.Schema({
  name:  { type: String, required: [true, 'Nom requis'], trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, match: [/^\S+@\S+\.\S+$/, 'Email invalide'] },
  age:   { type: Number, min: 4 },
  role:  { type: String, enum: ['user', 'admin'], default: 'user' }
}, { timestamps: true });
module.exports = mongoose.model('User', userSchema);   // collection « users »

const getArticleById = async (req, res) => {
  try {
    const article = await Article.findById(req.params.id).populate('author', 'name email');
    if (!article) return res.status(404).json({ message: 'Article introuvable' });
    res.status(200).json(article);
  } catch (err) {
    if (err.name === 'CastError') return res.status(400).json({ message: 'Id invalide' });
    res.status(500).json({ message: err.message });
  }
};
```

| Erreur Mongoose | Cause | Code |
|---|---|---|
| `ValidationError` | règle du schéma violée | 400 |
| `CastError` | id mal formé (`"abc"`) | 400 |
| `err.code === 11000` | doublon sur un champ `unique` | 409 |
| `findById` renvoie `null` | id valide mais absent | 404 |

**Pièges.**

* `await` hors d'une fonction `async` provoque une SyntaxError.
* Sans `{ new: true }`, `findByIdAndUpdate` renvoie l'**ancien** document. Sans `runValidators: true`, la mise à jour n'est pas validée.
* `unique` n'est **pas** un validateur : c'est un index, d'où l'erreur 11000 (et non une `ValidationError`).
* Le `.env` doit être dans `.gitignore` ; on versionne seulement `.env.example`.

## S4 — Authentification JWT & sécurité

**Concepts.**

* Mot de passe : `bcrypt.genSalt(10)` + `bcrypt.hash` → `$2a$10$...` (60 caractères). Connexion : `bcrypt.compare(saisie, hash)`.
* Pourquoi bcrypt ? C'est une fonction à sens unique, **salée** (inutile d'essayer les rainbow tables) et **lente** (facteur de coût), contrairement à MD5/SHA-256 (rapides) et à AES (réversible).
* JWT = `header.payload.signature` (HS256). Le payload `{ id, role, iat, exp }` est **lisible** (Base64Url) mais **infalsifiable** sans `JWT_SECRET`.
* L'authentification est **stateless** : le client envoie `Authorization: Bearer <token>` à chaque requête.
* `protect` → 401 ; `adminOnly` → 403 ; on chaîne `router.get('/', protect, adminOnly, getAllUsers)`.
* **Anti-escalade** : `register` force `role: 'user'`.

```js
const generateToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });

const protect = async (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return res.status(401).json({ message: 'Non autorisé, pas de jeton' });
  try {
    const decoded = jwt.verify(auth.split(' ')[1], process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError')
      return res.status(401).json({ message: 'Votre session a expire, veuillez vous reconnecter' });
    res.status(401).json({ message: 'Jeton invalide' });
  }
};

const adminOnly = (req, res, next) =>
  req.user && req.user.role === 'admin' ? next() : res.status(403).json({ message: 'Accès réservé aux administrateurs' });
```

**Pièges.**

* Confondre **401** (qui es-tu ?) et **403** (je sais qui tu es, mais c'est interdit).
* Mettre des données sensibles dans le payload : il est **lisible par tous**.
* Prendre l'auteur dans `req.body` : il faut utiliser `req.user._id`.
* Déclarer `GET /:id` **avant** `GET /my-articles` : `my-articles` est alors pris pour un id (CastError).
* Renvoyer le hash du mot de passe : utiliser `.select('-password')`.
* Écrire « email inconnu » ou « mot de passe faux » séparément : on renvoie **le même message 401** pour les deux cas (pour ne pas révéler quels emails existent).

## S5 — React, Vite, JSX, useState, useEffect

**Concepts.**

* SPA : `index.html` contient `<div id="root">` et `main.jsx` exécute `createRoot(...).render(<App />)`.
* Un composant est une fonction qui retourne du JSX. Son nom commence par une **majuscule**.
* JSX : un seul parent (ou `<>...</>`), `className`, `{expression}`, balises fermées, `key` dans les `map`.
* Props = paramètres en lecture seule.
* `useState` : une valeur + un setter qui déclenche un nouveau rendu. On utilise la forme fonctionnelle `setX(prev => ...)`, et une **initialisation paresseuse** `useState(() => lireLocalStorage())`.
* **Immutabilité** : `[...arr, x]`, `arr.filter(...)`, `{ ...obj, k: v }`. Jamais `push` ou une affectation directe sur un état.
* `useEffect(fn, deps)` :

| Dépendances | Exécution |
|---|---|
| aucun tableau | après **chaque** rendu |
| `[]` | une fois, au montage |
| `[a, b]` | au montage, puis quand `a` ou `b` change |

* La fonction de nettoyage `return () => ...` s'exécute avant l'effet suivant et au démontage.

```jsx
function Counter() {
  const [count, setCount] = useState(() => Number(localStorage.getItem('count')) || 0);
  useEffect(() => { localStorage.setItem('count', count); document.title = `Compteur : ${count}`; }, [count]);
  useEffect(() => {
    const id = setInterval(() => console.log('tic'), 1000);
    return () => clearInterval(id);            // nettoyage
  }, []);
  return <button onClick={() => setCount(c => c + 1)}>+1 ({count})</button>;
}
```

**Pièges.**

* Une variable `let` normale ne déclenche **aucun** rendu.
* `onClick={handle()}` **appelle** la fonction pendant le rendu : écrire `onClick={handle}` ou `onClick={() => handle(x)}`.
* Un `setState` dans un `useEffect` sans dépendances provoque une **boucle infinie**.
* `setInterval` ou `addEventListener` sans nettoyage : fuite mémoire et double déclenchement.
* `setCount(count + 1)` ×3 dans le même clic donne +1 : il faut `setCount(c => c + 1)`.
* `localStorage` ne stocke que des **chaînes** : `JSON.stringify` / `JSON.parse`.

## S6 — useContext & Redux Toolkit

**Concepts.**

* **Prop drilling**, et ses deux remèdes : le Context (données stables) et Redux (données fréquentes).
* Context : `createContext` → `<Provider value>` → `useContext`. Tous les consommateurs se re-rendent à chaque changement de `value`.
* Redux, flux unidirectionnel : `dispatch(action)` → reducer pur → store → `useSelector` → re-rendu **ciblé**.
* `createSlice({ name, initialState, reducers })` génère `slice.actions` et `slice.reducer`. **Immer** autorise la « mutation » dans les reducers.
* `configureStore({ reducer: { cart: cartReducer } })` + `<Provider store={store}>`.

```js
// cartSlice.js
const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [], totalCount: 0 },
  reducers: {
    addItem: (state, action) => {
      const ex = state.items.find(i => i.id === action.payload.id);
      ex ? ex.quantity += 1 : state.items.push({ ...action.payload, quantity: 1 });
      state.totalCount = state.items.reduce((s, i) => s + i.quantity, 0);
    }
  }
});
export const { addItem } = cartSlice.actions;
export default cartSlice.reducer;

// Composant
const count = useSelector((state) => state.cart.totalCount);
const dispatch = useDispatch();
<button onClick={() => dispatch(addItem(produit))}>Ajouter</button>
```

**Pièges.**

* Pas de `<Provider>` : erreur *could not find react-redux context value*.
* `dispatch(addItem)` sans parenthèses envoie le *créateur* de l'action et non l'action elle-même.
* Muter l'état **en dehors** d'un reducer RTK (par exemple dans un `useState`) : l'interface ne se met pas à jour.
* Retourner un nouvel état **et** muter `state` dans le même reducer est interdit avec Immer.
* Mettre un objet qui change souvent dans un Context provoque des re-rendus massifs.

## S7 — React Router v6 & Axios / CORS

**Concepts.**

* `BrowserRouter` (dans `main.jsx`) > `Routes` > `Route`.
* Layout + `<Outlet/>`, `index`, `*` (404).
* `Link` / `NavLink` (classe `active`), **jamais `<a href>`**, sinon rechargement et perte de l'état.
* `useParams()` donne une **chaîne** ; `useNavigate()` permet `navigate('/x')` et `navigate(-1)`.
* **CORS** : le navigateur bloque une réponse venant d'une autre **origine** (protocole + hôte + port) si le serveur ne l'autorise pas. Le correctif est **côté serveur** : `app.use(cors({ origin: 'http://localhost:5173' }))`.
* **Axios** : `axios.create({ baseURL })`, données dans `res.data`, 4xx/5xx = exception.
* Triptyque **data / loading / error**.

```jsx
<Routes>
  <Route path="/" element={<RootLayout />}>
    <Route index element={<Accueil />} />
    <Route path="articles" element={<ArticleList />} />
    <Route path="articles/:id" element={<ArticleDetail />} />
    <Route path="*" element={<NotFound />} />
  </Route>
</Routes>

function ArticleDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  useEffect(() => {
    api.get(`/articles/${id}`)
      .then(res => setArticle(res.data))
      .catch(() => setError('Introuvable'))
      .finally(() => setLoading(false));
  }, [id]);                                   // se relance si l'id change
  if (loading) return <p>Chargement...</p>;
  if (error) return <p>{error}</p>;
  return <h2>{article.titre}</h2>;
}
```

**Pièges.**

* `useNavigate` en dehors d'un Router provoque une erreur : il faut `BrowserRouter` dans `main.jsx`.
* `<Outlet/>` oublié : les pages enfants ne s'affichent jamais.
* Initialiser `useState(null)` puis faire `.map` provoque un crash : utiliser `[]` pour une liste.
* `cors()` placé **après** les routes, ou mauvaise origine (`http://localhost:5173/` avec un slash final ≠ `http://localhost:5173`).
* `useEffect(async () => ...)` est interdit : déclarer une fonction `async` **à l'intérieur** de l'effet.

## S8 — Authentification full-stack (Redux + Axios + routes protégées)

**Concepts.**

* `authSlice { user, token }` avec `loginSuccess` / `logout`, persisté dans `localStorage` et relu dans `initialState` (survit au F5).
* **Intercepteur de requête** : ajoute `Authorization: Bearer ${store.getState().auth.token}` (pas de hook en dehors d'un composant) et **`return config`**.
* **Intercepteur de réponse** : sur un 401, `dispatch(logout())` et redirection vers `/login`.
* `<ProtectedRoute>` : `if (!user) return <Navigate to="/login" replace />; return children;`.
* Le front **affiche**, le back **décide** : modifier `localStorage` ne contourne pas `jwt.verify`.

**Pièges.**

* Oublier `return config` : la requête part sans configuration ou échoue.
* Mettre le jeton dans le corps au lieu de l'en-tête ; oublier l'espace dans `'Bearer '`.
* L'intercepteur 401 appliqué au login lui-même crée une boucle et cache le message « identifiants invalides ».
* Cacher un bouton n'est **pas** une sécurité : la route Express doit rester protégée.

## S9 — Gemini (BFF) & déploiement

**Concepts.**

* **Ne jamais exposer une clé** dans `VITE_*` : elle est copiée en clair dans `dist/`. On passe par un **proxy BFF** Express (`process.env.GEMINI_API_KEY`).
* Prompt structuré : **ROLE, PUBLIC, FORMAT, TÂCHE, SÉCURITÉ** (donnée utilisateur isolée entre balises, contre l'injection de prompt).
* Sortie JSON imposée par un **schéma**.
* `express-rate-limit` donne 429 ; l'échec de Gemini donne 502.
* Déploiement :
  * **Atlas** : `MONGO_URI` et Network Access ;
  * **Render** : `process.env.PORT`, variables d'environnement, `/api/health` ;
  * **Vercel** : `VITE_API_URL`, `vercel.json` rewrites → `index.html` (F5 sur une route React) ;
  * **CORS_ORIGINS** = l'URL Vercel.

**Pièges.**

* Port codé en dur sur Render : *failed to respond*.
* `VITE_API_URL` défini après le build : le front appelle encore `localhost`.
* F5 sur `/articles/1` en production sans `vercel.json` : 404 NOT_FOUND.
* Fichier `.env` poussé sur GitHub : il faut **révoquer** la clé immédiatement (la supprimer du dépôt ne suffit pas, l'historique la garde).

# Partie 3 — Quiz (QCM + code)

> Répondre sur une feuille, puis vérifier dans la partie 4. Barème indicatif : 1 point par question.

## A. QCM

**Q1.** `app.get('/api/articles/:id', ...)` est appelé avec `/api/articles/7`. Que vaut `typeof req.params.id` ?
a) `number` · b) `string` · c) `undefined` · d) `object`

**Q2.** Quel code renvoyer quand un `POST /api/users` réussit ?
a) 200 · b) 201 · c) 204 · d) 302

**Q3.** Quel est l'ordre d'affichage ?
```js
console.log('A'); setTimeout(() => console.log('B'), 0);
Promise.resolve().then(() => console.log('C')); console.log('D');
```
a) A B C D · b) A D B C · c) A D C B · d) A C D B

**Q4.** Sans `app.use(express.json())`, que vaut `req.body` dans un POST JSON ?
a) `{}` · b) la chaîne JSON brute · c) `undefined` · d) une erreur 400 automatique

**Q5.** `articles.findIndex(a => a.id === 99)` quand l'élément n'existe pas renvoie :
a) `undefined` · b) `null` · c) `-1` · d) `false`

**Q6.** Un routeur est monté avec `app.use('/api/users', userRoutes)`. Pour répondre à `GET /api/users/:id`, on écrit dans le routeur :
a) `router.get('/api/users/:id')` · b) `router.get('/:id')` · c) `router.get('users/:id')` · d) `app.get('/:id')`

**Q7.** `User.findById('abc')` lève :
a) `ValidationError` · b) `CastError` · c) `MongoServerError 11000` · d) rien, renvoie `null`

**Q8.** Inscription avec un email déjà utilisé (champ `unique`) : quel code est le plus approprié ?
a) 400 · b) 401 · c) 404 · d) 409

**Q9.** Pour remplacer l'ObjectId `author` par `{ name, email }` :
a) `.select('author')` · b) `.populate('author', 'name email')` · c) `.lean()` · d) `.join('users')`

**Q10.** Que contient la partie *payload* d'un JWT et est-elle chiffrée ?
a) le mot de passe, chiffré · b) `{ id, role, iat, exp }`, encodée mais **non** chiffrée · c) la signature · d) le secret

**Q11.** Un utilisateur connecté (rôle `user`) appelle `GET /api/users` protégé par `protect, adminOnly` :
a) 200 · b) 401 · c) 403 · d) 404

**Q12.** Pourquoi `bcrypt` plutôt que `SHA-256` ?
a) plus court · b) réversible · c) salé et volontairement lent · d) plus rapide

**Q13.** `useEffect(() => { ... }, [])` s'exécute :
a) à chaque rendu · b) une seule fois au montage · c) jamais · d) au démontage seulement

**Q14.** Quelle mise à jour d'un tableau dans un état React est correcte ?
a) `items.push(x); setItems(items)` · b) `setItems([...items, x])` · c) `items[items.length] = x` · d) `setItems(items.push(x))`

**Q15.** Dans un reducer `createSlice`, `state.items.push(x)` est :
a) interdit · b) autorisé grâce à Immer · c) autorisé seulement avec `return state` · d) une erreur de compilation

**Q16.** Erreur *could not find react-redux context value* : cause ?
a) store vide · b) `<Provider store={store}>` manquant · c) `useDispatch` mal importé · d) Redux DevTools absent

**Q17.** Pourquoi utiliser `<Link to="/articles">` plutôt que `<a href="/articles">` ?
a) meilleur SEO · b) évite un rechargement complet et conserve l'état · c) obligatoire en HTML5 · d) plus rapide à écrire

**Q18.** Une erreur CORS se corrige :
a) dans React avec un en-tête · b) dans le serveur Express avec `cors()` · c) dans Postman · d) dans MongoDB

**Q19.** Dans `api.js`, pourquoi lire le jeton avec `store.getState()` et pas `useSelector` ?
a) plus rapide · b) `api.js` n'est pas un composant : les hooks y sont interdits · c) `useSelector` est obsolète · d) pour éviter CORS

**Q20.** Une clé dans `VITE_GEMINI_API_KEY` :
a) reste secrète · b) est copiée en clair dans le bundle `dist/` · c) est chiffrée par Vite · d) n'est lue que par Vercel

**Q21.** Le 11ᵉ appel en une minute à une route limitée à 10 renvoie :
a) 401 · b) 403 · c) 429 · d) 500

**Q22.** Sur Vercel, F5 sur `/articles/3` donne `404 NOT_FOUND`. Solution :
a) `vercel.json` avec rewrites vers `/index.html` · b) changer de port · c) `HashRouter` obligatoire · d) ajouter `cors()`

## B. Questions de code

**C1.** Trouvez **deux** bugs :
```js
app.get('/api/articles/:id', (req, res) => {
  const article = articles.find(a => a.id === req.params.id);
  if (!article) res.status(404).json({ error: 'Introuvable' });
  res.json(article);
});
```

**C2.** Le filtre `?author=Aya` ne marche jamais. Pourquoi ?
```js
app.get('/api/articles', (req, res) => res.json(articles));
app.get('/api/articles', (req, res) => {
  const result = articles.filter(a => a.author === req.query.author);
  res.json(result);
});
```

**C3.** Ce composant affiche toujours 1 après un clic. Pourquoi, et comment corriger ?
```jsx
const ajouterTrois = () => { setCount(count + 1); setCount(count + 1); setCount(count + 1); };
```

**C4.** Ce composant fait planter le navigateur. Pourquoi ?
```jsx
const [data, setData] = useState([]);
useEffect(() => { api.get('/articles').then(res => setData(res.data)); });
```

**C5.** Écrivez le middleware `adminOnly` (403 sinon) et la ligne de route qui protège `DELETE /api/users/:id` pour les admins seulement.

**C6.** L'appel à `GET /api/articles/my-articles` renvoie 400 « Id invalide ». Pourquoi ?
```js
router.get('/:id', getArticleById);
router.get('/my-articles', protect, getMyArticles);
```

**C7.** Complétez l'intercepteur pour envoyer le jeton automatiquement :
```js
api.interceptors.request.use((config) => {
  const token = ________________________;
  if (token) ________________________;
  ________________________;
});
```

**C8.** Écrivez `ProtectedRoute` (redirection vers `/login` si personne n'est connecté).

**C9.** Que manque-t-il pour que le compteur cesse de compter après avoir masqué `<AutoTimer/>` ?
```jsx
useEffect(() => { setInterval(() => setSec(s => s + 1), 1000); }, []);
```

**C10.** Écrivez le schéma Mongoose `Article` : `title` requis (5 à 100 caractères), `content` requis, `category` parmi `Tech`/`Science`/`Art` (défaut `Tech`), `author` référence `User`, avec les dates automatiques.

# Partie 4 — Corrigé

## A. QCM

| Q | Rép. | Justification |
|---|---|---|
| 1 | **b** | Tout ce qui vient de l'URL est une chaîne : `Number(req.params.id)` |
| 2 | **b** | 201 Created |
| 3 | **c** | Synchrone (A, D) → micro-tâche (C) → timer (B) |
| 4 | **c** | `undefined` : le corps n'est pas analysé |
| 5 | **c** | `-1` |
| 6 | **b** | Chemin relatif au préfixe de montage |
| 7 | **b** | `CastError`, donc 400 |
| 8 | **d** | 409 Conflict (erreur 11000) |
| 9 | **b** | `populate(chemin, champs)` |
| 10 | **b** | Base64Url, lisible ; la sécurité vient de la signature |
| 11 | **c** | Authentifié mais non autorisé : 403 |
| 12 | **c** | Sel + coût contre la force brute et les rainbow tables |
| 13 | **b** | `[]` : uniquement au montage |
| 14 | **b** | Nouveau tableau (immutabilité) |
| 15 | **b** | Immer produit la copie immuable |
| 16 | **b** | Il manque le Provider |
| 17 | **b** | Navigation côté client via l'History API |
| 18 | **b** | C'est le serveur qui autorise l'origine |
| 19 | **b** | Les règles des hooks : uniquement dans des composants ou des hooks |
| 20 | **b** | Les variables `VITE_*` sont publiques |
| 21 | **c** | 429 Too Many Requests |
| 22 | **a** | Réécriture SPA |

## B. Code

**C1.** (1) `req.params.id` est une chaîne : comparer avec `Number(req.params.id)`. (2) `return` manquant avant `res.status(404)` : la fonction continue et tente une seconde réponse (*Cannot set headers after they are sent*).

**C2.** Express exécute **la première** route qui correspond : la seconde n'est jamais atteinte. Il faut fusionner les deux : `const { author } = req.query; const result = author ? articles.filter(...) : articles;`.

**C3.** `count` vaut la même valeur dans les trois appels (la valeur du rendu en cours), donc on calcule trois fois `0 + 1`. Correction : `setCount(c => c + 1)` ×3.

**C4.** Pas de tableau de dépendances : l'effet s'exécute après **chaque** rendu, `setData` provoque un nouveau rendu, qui relance l'effet, et ainsi de suite (boucle infinie de requêtes). Il faut ajouter `[]`.

**C5.**
```js
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') return next();
  return res.status(403).json({ message: 'Accès réservé aux administrateurs' });
};
router.delete('/:id', protect, adminOnly, deleteUser);   // protect TOUJOURS avant adminOnly
```

**C6.** Les routes sont testées dans l'ordre : `/:id` capture `my-articles` comme id, ce qui donne une CastError (400). Il faut déclarer `/my-articles` **avant** `/:id`.

**C7.**
```js
api.interceptors.request.use((config) => {
  const token = store.getState().auth.token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
```

**C8.**
```jsx
export default function ProtectedRoute({ children }) {
  const user = useSelector((state) => state.auth.user);
  if (!user) return <Navigate to="/login" replace />;
  return children;
}
// <Route path="nouveau" element={<ProtectedRoute><ArticleCreate /></ProtectedRoute>} />
```

**C9.** La fonction de **nettoyage** :
```jsx
useEffect(() => {
  const id = setInterval(() => setSec(s => s + 1), 1000);
  return () => clearInterval(id);
}, []);
```

**C10.**
```js
const articleSchema = new mongoose.Schema({
  title:    { type: String, required: true, minlength: 5, maxlength: 100, trim: true },
  content:  { type: String, required: true },
  category: { type: String, enum: ['Tech', 'Science', 'Art'], default: 'Tech' },
  author:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });
module.exports = mongoose.model('Article', articleSchema);
```

# Partie 5 — Questions orales probables (réponses courtes)

* **Différence entre `req.params`, `req.query` et `req.body` ?** Segment de chemin (`/:id`) ; paramètres après `?` ; corps JSON (POST/PUT).
* **PUT ou PATCH ?** PUT remplace la ressource (le cours l'utilise pour une mise à jour partielle) ; PATCH modifie partiellement.
* **Pourquoi Mongoose et pas le driver natif ?** Schémas, validation, modèles, `populate` et middlewares.
* **Pourquoi un serveur « stateless » ?** Il ne garde aucune session en RAM : il peut passer à l'échelle horizontalement, et le jeton porte l'identité.
* **Où stocker le JWT côté client ?** Dans le cours : `localStorage` (simple, mais exposé au XSS). Alternative plus sûre : un cookie `httpOnly`.
* **Context ou Redux ?** Context pour les données rares (thème, langue) ; Redux pour l'état métier fréquent, avec re-rendus ciblés et DevTools.
* **Qu'est-ce qu'une SPA ?** Une seule page HTML ; le routage est fait côté client (History API), sans rechargement.
* **Qu'est-ce que CORS ?** Une politique **du navigateur** qui bloque la lecture d'une réponse venant d'une autre origine, sauf si le serveur envoie `Access-Control-Allow-Origin`.
* **Qu'est-ce qu'un BFF ?** Un serveur intermédiaire qui détient les secrets et appelle les API tierces pour le front.
* **Pourquoi `/api/health` ?** C'est une sonde que la plateforme (Render) interroge pour savoir si le service est vivant.
