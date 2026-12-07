---
title: "Compte-rendu — Séance 7 : React Router (SPA) & Axios / CORS"
subtitle: "Cours MERN Stack — Dr. Abdelweheb GUEDDES — École Polytechnique de Sousse — 2026-2027"
author: "Ahmed Maallem — Groupe : 5ème DS G1"
---

# Objectif de la séance

Transformer l'application React en **SPA multi-pages** avec React Router v6 (routes imbriquées, paramètres dynamiques, navigation programmatique), puis la relier à une **API Express** (port 5000) avec **Axios** en respectant la politique **CORS**.

```bash
npm install react-router-dom axios          # front (port 5173)
cd server && npm install express cors && node server.js   # back (port 5000)
```

```text
src/
├── main.jsx               # <BrowserRouter><App/></BrowserRouter>
├── App.jsx                # <Routes> imbriquées sous <RootLayout/>
├── layouts/RootLayout.jsx # Navbar + <Outlet/> + Footer
├── components/Navbar.jsx  # <NavLink> (classe active automatique)
├── services/api.js        # axios.create({ baseURL: 'http://localhost:5000/api' })
└── pages/                 # Accueil, ArticleList, ArticleDetail, ArticleCreate, APropos, NotFound
server/server.js           # app.use(cors({ origin: 'http://localhost:5173' })) + CRUD articles
```

# 1. Réponse à l'encadré « Prédisez »

**`<a href="/articles">` au lieu de `<Link to="/articles">` : que deviennent le panier Redux et le thème ?**
Ils sont **perdus**. `<a href>` demande au navigateur de détruire la page et de recharger toute l'application depuis le serveur. Tout ce qui vit en mémoire vive disparaît : les `useState`, les contextes et le store Redux (sauf ce qui a été sauvegardé dans `localStorage`). `<Link>` et `<NavLink>` utilisent l'API History (`pushState`) : l'URL change, React affiche le bon composant, **sans rechargement**.

# 2. Notions clés

* **SPA vs MPA** : une SPA charge **une seule** page HTML et réécrit le DOM côté client ; une MPA recharge une page complète à chaque clic.
* **Les 4 composants de base** : `BrowserRouter` (écoute l'URL), `Routes` (choisit la meilleure correspondance), `Route path element` (associe un chemin à un composant), `Outlet` (emplacement où le layout affiche la route enfant).
* **Routes imbriquées** : `<Route path="/" element={<RootLayout/>}>` contient `<Route index .../>` (pour `/`), `articles`, `articles/:id`, `nouveau`, `a-propos` et `*` (404). La Navbar et le Footer ne sont écrits qu'une seule fois.
* **`NavLink`** ajoute automatiquement la classe `active` au lien de la page courante.
* **`useParams()`** : `const { id } = useParams()` (toujours une **chaîne**, comme `req.params`). **`useNavigate()`** : `navigate('/articles')`, `navigate(-1)`.
* **Architecture 3-tiers** : React (5173) → Express (5000) → données. Deux ports = deux **origines** différentes, donc le navigateur bloque la réponse si le serveur n'envoie pas `Access-Control-Allow-Origin`. On ajoute `app.use(cors({ origin: 'http://localhost:5173' }))` **avant** les routes. CORS est une protection **du navigateur** : Postman et curl n'y sont pas soumis.
* **Axios** : `axios.create({ baseURL })` crée une instance réutilisable. Le JSON est déjà converti dans `res.data`, et les statuts 4xx/5xx **lèvent une exception** (contrairement à `fetch`).
* **Triptyque asynchrone** : `data` (initialisé à `[]` et non `null`), `loading` et `error`. `useEffect(..., [])` déclenche l'appel au montage. On affiche d'abord `if (loading)`, puis `if (error)`, puis les données. `finally` remet `loading` à `false` dans tous les cas.
* **Formulaire contrôlé** : `value={titre}` + `onChange={(e) => setTitre(e.target.value)}`. On appelle `e.preventDefault()` dans `onSubmit`, puis `await api.post('/articles', {...})` et `navigate('/articles')`.

# 3. Parcours testé (captures en Annexe B)

| Étape | Résultat |
|---|---|
| `/` : route `index` affichée dans l'`Outlet` | Accueil + Navbar (capture 01) |
| `/articles` : `GET /api/articles` | 4 cartes, compteur (4) (capture 02) |
| `/articles/2` : `useParams` puis `GET /api/articles/2` | page détail (capture 04) |
| `/nouveau` : `POST` (201) puis `navigate('/articles')` | le nouvel article apparaît dans la liste (captures 05–06) |
| `/xyz` : route `*` | page 404 (capture 07) |

# 4. Défis

**Défi 1 — Suppression.** Dans `ArticleDetail.jsx` : `if (!confirm(...)) return; await api.delete(`/articles/${id}`); navigate('/articles');`.

**Défi 2 — Filtre par catégorie (sans requête supplémentaire).** On utilise `const [categorieActive, setCategorieActive] = useState('Tous')` avec des boutons Tous / Architecture / Front-End / Back-End / Cybersecurite. La valeur affichée est **calculée** : `const visibles = categorieActive === 'Tous' ? articles : articles.filter(a => a.categorie === categorieActive)`. Le tableau `articles` d'origine n'est jamais modifié (capture 03).

**Défi 3 — Retour arrière sur la 404.** Dans `NotFound.jsx` : `const navigate = useNavigate();` puis `<button onClick={() => navigate(-1)}>`.

# 5. Diagnostic des erreurs fréquentes

| Symptôme | Cause / solution |
|---|---|
| *blocked by CORS policy* | `cors()` absent ou placé après les routes, ou mauvaise origine |
| `ERR_CONNECTION_REFUSED` / *Network Error* | le serveur Express n'est pas lancé |
| *useNavigate() may be used only in the context of a Router* | `BrowserRouter` manquant dans `main.jsx` |
| *Cannot read properties of null (reading 'map')* | état initialisé à `null` au lieu de `[]` |
| Page blanche dans le layout | `<Outlet />` oublié dans `RootLayout` |

# Ce que je retiens

1. Navigation interne = `<Link>`/`<NavLink>` (jamais `<a href>`), donc pas de rechargement et l'état est conservé.
2. `BrowserRouter` > `Routes` > `Route` ; layout + `Outlet` ; `index` ; `*` pour la 404.
3. `useParams` lit l'URL, `useNavigate` redirige par code.
4. Axios : `axios.create`, `res.data`, `try/catch/finally` + triptyque data/loading/error.
5. CORS se configure **côté serveur** (`app.use(cors({ origin }))`), avant les routes.
