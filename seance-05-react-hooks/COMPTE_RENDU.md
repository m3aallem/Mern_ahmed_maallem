---
title: "Compte-rendu — Séance 5 : React, Vite, JSX & les Hooks useState / useEffect"
subtitle: "Cours MERN Stack — Dr. Abdelweheb GUEDDES — École Polytechnique de Sousse — 2026-2027"
author: "Ahmed Maallem — Groupe : 5ème DS G1"
---

# Objectif de la séance

Créer un projet React avec **Vite**, comprendre qu'un composant est une **fonction JavaScript qui retourne du JSX**, et maîtriser `useState` (état réactif) et `useEffect` (effets de bord, cycle de vie, nettoyage) avec un compteur interactif.

```bash
npm create vite@latest mon-compteur-react -- --template react   # création
npm install && npm run dev                                       # http://localhost:5173
```

```text
index.html (<div id="root">) -> src/main.jsx (createRoot(...).render(<App/>)) -> src/App.jsx
src/components/Header.jsx   # props titre / sousTitre + date du jour
src/components/Counter.jsx  # useState, useEffect, localStorage, défis 1-3
src/components/AutoTimer.jsx# setInterval + nettoyage (cleanup)
```

# 1. Réponses aux encadrés « Prédisez »

**Une seule page `index.html` avec un `<div id="root">` vide : d'où viennent les boutons et les titres ?**
Ils sont créés **par JavaScript**. `main.jsx` appelle `ReactDOM.createRoot(document.getElementById('root')).render(<App />)` : React exécute les fonctions composants, obtient l'arbre JSX et construit le DOM à l'intérieur de `#root`. C'est le principe d'une SPA (*Single-Page Application*).

**`let compteur = 0` puis `compteur = compteur + 1` : la console affiche 1, 2, 3, mais l'écran reste à 0. Pourquoi ?**
React ne surveille pas les variables ordinaires. Modifier `compteur` ne déclenche **aucun nouveau rendu**. De plus, à chaque rendu, la fonction est ré-exécutée et `let compteur = 0` repart de 0. Il faut `const [count, setCount] = useState(0)` : le *setter* mémorise la valeur et demande à React de ré-exécuter le composant.

**Compteur à 42 puis F5 : revient-il à 0 ?**
**Non**, grâce à deux mécanismes : l'effet `useEffect(() => localStorage.setItem('mon_compteur_valeur', ...), [count])` sauvegarde à chaque changement, et l'initialisation paresseuse `useState(() => parseInt(localStorage.getItem(...)) || 0)` relit la valeur au démarrage. Vérifié en capture : la valeur et l'historique survivent au F5.

# 2. Notions clés

* **JSX** : un seul élément racine (ou `<>...</>`), `className` au lieu de `class`, balises auto-fermées (`<input />`), `{ }` pour insérer du JavaScript.
* **Props** : les arguments d'un composant, en lecture seule (`function Header({ titre, sousTitre })`).
* **`useState`** : `const [valeur, setValeur] = useState(initial)`. Forme fonctionnelle `setCount(prev => prev + 1)` quand la nouvelle valeur dépend de l'ancienne.
* **Immutabilité** : jamais `historique.push(x)` sur un état, car c'est la même référence et React ne voit aucun changement. On crée un nouveau tableau : `setHistorique([...historique, x])`.
* **`useEffect(fn, deps)`** : `[]` = une fois au montage ; `[count]` = au montage puis à chaque changement de `count` ; sans tableau = après **chaque** rendu (risque de boucle infinie si l'effet appelle un setter).
* **Nettoyage** : l'effet peut retourner une fonction appelée avant le prochain effet et au **démontage**. Elle sert à `clearInterval`, `removeEventListener`, etc., pour éviter les fuites mémoire.
* **`key`** : un identifiant stable pour chaque élément d'une liste générée avec `map`.

# 3. Points de contrôle validés

| Point de contrôle | Résultat |
|---|---|
| Header : titre, sous-titre et date en français | OK (capture 01) |
| +1 / -1 / Reset réactifs | OK |
| Pas 5, trois clics sur +5 | **15** en vert, « Ajout de 5 », 3 clics, historique `+5, +5, +5` (capture 02) |
| Titre de l'onglet | « Compteur : 43 » après les manipulations |
| F5 | valeur conservée (localStorage) |
| Masquer/afficher le chronomètre | le `clearInterval` du nettoyage arrête le timer, pas de fuite |

# 4. Défis

**Défi 1 — Bornes ±50.** Constantes `MAX = 50` et `MIN = -50`. Avant de modifier `count`, on vérifie `count + step > MAX` : si c'est le cas, on refuse et on affiche « Seuil maximal de 50 atteint ! » en rouge. De plus, `disabled={count + step > MAX}` désactive le bouton (capture 03 : à 45 avec un pas de 10, le bouton +10 est grisé et la flèche ↑ affiche l'alerte).

**Défi 2 — Historique persistant.**
```js
const [historique, setHistorique] = useState(() => {
  const saved = localStorage.getItem('mon_compteur_historique');
  return saved ? JSON.parse(saved) : [];            // texte JSON -> tableau
});
useEffect(() => {
  localStorage.setItem('mon_compteur_historique', JSON.stringify(historique)); // tableau -> texte
}, [historique]);
```
`localStorage` ne stocke que des chaînes : on utilise `JSON.stringify` pour écrire et `JSON.parse` pour lire.

**Défi 3 — Clavier (↑ / ↓) avec nettoyage.**
```js
useEffect(() => {
  const handleKeyDown = (e) => {
    if (e.key === 'ArrowUp') handleIncrement();
    else if (e.key === 'ArrowDown') handleDecrement();
  };
  window.addEventListener('keydown', handleKeyDown);
  return () => window.removeEventListener('keydown', handleKeyDown); // nettoyage obligatoire
}, [count, step, totalClics, historique]);
```
Les dépendances font ré-attacher l'écouteur avec les valeurs à jour. Grâce au nettoyage, il n'y a jamais deux écouteurs en même temps (sinon un appui compterait double).

# 5. Les 5 erreurs fatales en React

| Erreur | Conséquence | Bonne pratique |
|---|---|---|
| `count = count + 1` | aucun nouveau rendu | `setCount(prev => prev + 1)` |
| `arr.push(item)` sur un état | même référence, pas de mise à jour | `[...arr, item]` |
| `useEffect(fn)` sans dépendances + setter | boucle infinie | `[]` ou `[dep]` |
| `setInterval` sans nettoyage | fuite mémoire | `return () => clearInterval(id)` |
| `map` sans `key` | avertissement, bugs de tri | `key={item.id}` |

Les captures de l'application sont dans l'Annexe B et le code complet dans l'Annexe C.
