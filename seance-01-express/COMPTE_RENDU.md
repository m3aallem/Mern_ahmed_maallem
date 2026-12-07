---
title: "Compte-rendu — Séance 1 : Mon premier serveur Express (l'API d'un blog)"
subtitle: "Cours MERN Stack — Dr. Abdelweheb GUEDDES — École Polytechnique de Sousse — 2026-2027"
author: "Ahmed Maallem — Groupe : 5ème DS G1"
---

# Objectif de la séance

Créer un serveur Node.js/Express qui répond à des requêtes HTTP (GET et POST), le tester avec le navigateur et un client HTTP (Postman), et pratiquer les écritures modernes de JavaScript (fonction fléchée, déstructuration, `find`, `filter`, template literals).

Lancer le projet :

```bash
npm install
npm run dev        # node --watch server.js -> http://localhost:3000
node exercices_js.js
```

# 1. Prédictions, résultats observés et explications

| Question | Ma prédiction | Résultat observé | Explication |
|---|---|---|---|
| Le `2` de `/api/articles/2` arrive-t-il comme nombre ou comme texte ? | Texte | Texte : `req.params.id` vaut `"2"` | Tout ce qui vient de l'URL est une **chaîne**. Sans `Number(...)`, `"2" === 2` est **faux**, donc `find` renvoie `undefined` et on obtient 404. |
| `total` pour `/api/articles` | 3 | 3 | Aucun filtre : tout le tableau est renvoyé. |
| `total` pour `?author=Aya` | 2 | 2 | `filter` garde les 2 articles dont l'auteur est Aya. |
| `total` pour `?author=Omar` | 0 | 0 (tableau `[]`) | `filter` renvoie un tableau vide, jamais `undefined`. |
| `GET /api/articles` | 200 | 200 OK | Lecture réussie. |
| `POST /api/articles` (titre + auteur) | 201 | 201 Created | Une ressource a été créée (id 4). |
| `GET /api/articles/4` | 200 | 200 OK | L'article créé existe tant que le serveur tourne. |
| `POST /api/articles` sans auteur | 400 | 400 Bad Request | La validation (titre ou auteur manquant) refuse la requête. |
| `GET /api/articles/99` | 404 | 404 Not Found | `find` ne trouve rien → message d'erreur JSON. |

**Après redémarrage du serveur**, le total revient à 3 : les données sont en mémoire vive (RAM). C'est pour cela qu'une base de données (MongoDB, séance 3) est nécessaire.

**Pourquoi `return` devant `res.status(404)` ?** Une requête ne reçoit qu'une seule réponse. Sans `return`, la fonction continue et tente de répondre une deuxième fois → erreur `Cannot set headers after they are sent`.

# 2. Exercice 2 — Notions JavaScript (`exercices_js.js`)

```js
const produits = [
  { nom: 'Clavier', prix: 45 },
  { nom: 'Écran', prix: 320 },
  { nom: 'Souris', prix: 25 }
];
const { nom, prix } = produits[0];                  // 1. déstructuration
console.log(nom, prix);
const souris = produits.find(p => p.nom === 'Souris'); // 2. find
console.log(souris.prix);
console.log(produits.filter(p => p.prix < 100));    // 3. filter
const avecRemise = (p) => p * 0.9;                  // 4. fonction fléchée
console.log(avecRemise(320));
```

Sortie obtenue dans le terminal (identique à la sortie attendue) :

```text
Clavier 45
25
[ { nom: 'Clavier', prix: 45 }, { nom: 'Souris', prix: 25 } ]
288
```

Le fichier contient aussi les défis du support « Fondations » : `map`, déstructuration avec renommage et valeur par défaut, spread/rest, `filter` + `map`, `async/await` avec `try/catch`, et la démonstration de l'ordre d'exécution :

```text
1 : début (synchrone)
4 : fin (synchrone)
3 : promesse (prioritaire)
2 : timer (setTimeout)
```

**Règle de priorité de Node.js :** code synchrone d'abord, puis les promesses (micro-tâches), puis les timers (`setTimeout`), même avec un délai de 0 ms. Node.js est mono-thread mais **non bloquant** : pendant qu'une opération lente (base de données, réseau) attend, il continue de servir les autres requêtes.

**Rôle de `express.json()` :** le corps d'une requête voyage sur le réseau sous forme de texte. Ce middleware le convertit en objet JavaScript et le range dans `req.body`. Sans lui, `req.body` vaut `undefined`. Il doit être déclaré **avant** les routes, et le client doit envoyer l'en-tête `Content-Type: application/json` (dans Postman : Body → raw → JSON).

# 3. Exercice 1 — Compléter l'API

| Route | Code | Explication |
|---|---|---|
| `GET /about` | 200 | Renvoie le nom de l'application, l'auteur, l'institution et la version. |
| `GET /api/users` | 200 | Renvoie `{ total, users }` à partir de la constante `users` (3 utilisateurs). |
| `GET /api/users/2` | 200 | `Number(req.params.id)` puis `users.find(...)`. |
| `GET /api/users/42` | 404 | Utilisateur absent → `{ error: "Utilisateur 42 introuvable" }`. |
| `POST /contact` (email + message) | 200 | `{ message: "Merci, votre message a bien été reçu" }`. |
| `POST /contact` sans message | 400 | Un champ manque → erreur explicite. |
| `GET /api/users?name=Aya` (bonus) | 200 | `req.query.name` + `filter` → 1 utilisateur. |

Le détail complet de chaque requête (méthode, URL, corps envoyé, statut et JSON reçu) se trouve dans **`TESTS_HTTP.md`**. Il remplace les captures Postman : les mêmes requêtes peuvent être rejouées telles quelles dans Postman.

**Point d'attention :** dans une version précédente du TP, deux routes `GET /api/articles` étaient déclarées (une sans filtre, une avec filtre). Express exécute **la première route qui correspond** : la seconde n'était jamais atteinte et le filtre `?author=` ne marchait pas. Il faut donc **une seule** route qui gère les deux cas.

# 4. Code complet

Le code complet (`server.js`, `exercices_js.js`, `package.json`) est dans ce dossier du dépôt Git et en annexe de ce compte-rendu. Le dossier `node_modules/` est exclu par `.gitignore`.

# Ce que je retiens

1. Le web est une conversation : **requête** (méthode + URL [+ corps JSON]) → **réponse** (code de statut + JSON).
2. Une route Express = « pour cette méthode et cette URL, exécute cette fonction » : `app.get('/url', (req, res) => {...})`.
3. Trois sources de données côté client : `req.params` (`/:id`), `req.query` (`?cle=valeur`), `req.body` (corps JSON, grâce à `express.json()`).
4. Une seule réponse par requête, avec le bon code : 200, 201, 400, 404 (2xx = succès, 4xx = erreur du client, 5xx = erreur du serveur).
5. Ce qui arrive par l'URL est toujours du texte : `Number(...)` avant de comparer à un nombre.
