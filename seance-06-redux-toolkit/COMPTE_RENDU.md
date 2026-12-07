---
title: "Compte-rendu — Séance 6 : État global — useContext & Redux Toolkit"
subtitle: "Cours MERN Stack — Dr. Abdelweheb GUEDDES — École Polytechnique de Sousse — 2026-2027"
author: "Ahmed Maallem — Groupe : 5ème DS G1"
---

# Objectif de la séance

Partager un état entre des composants éloignés **sans prop drilling** :

* **useContext** pour une donnée stable : le thème clair/sombre ;
* **Redux Toolkit** pour une donnée qui change souvent : le panier de la boutique *TechStore*.

Livrable : l'application `mon-app-state` avec un thème persistant et un panier Redux réactif.

```bash
npm install @reduxjs/toolkit react-redux
```

```text
src/
├── context/ThemeContext.jsx   # createContext + ThemeProvider + hook useTheme()
├── redux/cartSlice.js         # addItem, removeItem, clearCart, applyPromoCode
├── redux/uiSlice.js           # showToast / hideToast (défi 3)
├── redux/store.js             # configureStore({ reducer: { cart, ui } })
├── components/Navbar.jsx      # badge totalCount + bouton thème
├── components/ProductList.jsx # dispatch(addItem(produit)) + toast
├── components/Cart.jsx        # liste, total, code promo
├── components/NotificationToast.jsx
└── main.jsx                   # <Provider store> > <ThemeProvider> > <App/>
```

# 1. Réponses aux encadrés « Prédisez »

**Panier complet stocké dans un `useContext` : qui se re-rend au clic sur « Ajouter » ?**
**Tous** les composants abonnés au contexte. `useContext` n'a pas de sélecteur : dès que l'objet `value` change, chaque consommateur se re-rend entièrement, même s'il n'affiche qu'un badge. On réserve donc le Context aux données **stables** (thème, langue, utilisateur connecté). Redux est fait pour les données **fréquentes** : avec `useSelector`, un composant ne se re-rend que si **la portion qu'il lit** a changé.

**1 clic sur l'Écran UltraWide (850 DT) puis 2 clics sur le Clavier Mécanique (180 DT) : combien d'entrées dans `state.cart.items` et quelle valeur pour le badge ?**
**2 entrées distinctes** : l'écran avec `quantity: 1` et le clavier avec `quantity: 2`. Le second clic sur le clavier incrémente sa quantité au lieu d'ajouter une ligne. Le **badge affiche 3** (`totalCount` = somme des quantités). Total : 850 + 2 × 180 = **1210 DT**. Vérifié dans la capture 02.

# 2. Notions clés

* **État local vs global** : `useState` est privé à un composant. Un état global est lu et modifié par plusieurs composants.
* **Prop drilling** : faire descendre une prop à travers des composants qui ne s'en servent pas. C'est fragile et verbeux.
* **Context** : `createContext()` → `<Ctx.Provider value={...}>` en haut de l'arbre → `useContext(Ctx)` partout en dessous. Le hook personnalisé `useTheme()` encapsule `useContext(ThemeContext)`.
* **Flux unidirectionnel Redux** : clic → `dispatch(action)` → **reducer** (fonction pure) → nouveau **state** dans le store → `useSelector` → re-rendu.
* **`createSlice({ name, initialState, reducers })`** génère automatiquement les *action creators* (`addItem(payload)` → `{ type: 'cart/addItem', payload }`) et le reducer.
* **Immer** : dans un reducer RTK, on peut écrire `existing.quantity += 1` ou `state.items.push(...)`. Immer transforme cette « mutation » en une **copie immuable**. Ce n'est possible **que** dans `createSlice` : dans un `useState`, la mutation reste interdite.
* **`configureStore({ reducer: { cart: cartReducer, ui: uiReducer } })`** : un store unique, avec Redux DevTools activés.
* **`<Provider store={store}>`** dans `main.jsx` : sans lui, `useSelector` provoque l'erreur *could not find react-redux context value*.
* **Hooks** : `useSelector((state) => state.cart.totalCount)` pour lire ; `const dispatch = useDispatch(); dispatch(addItem(p))` pour écrire.
* **Alternatives** : Zustand (store minimaliste à base de hooks) et Jotai (atomes).

# 3. Points de contrôle

| Vérification | Résultat |
|---|---|
| Bascule clair/sombre (Context) | OK ; le thème est conservé après F5 (`localStorage`) |
| 1 écran + 2 claviers | `items.length = 2`, badge **3**, total **1210 DT** (capture 02) |
| Bouton « − » sur un article de quantité 1 | la ligne disparaît (`filter`) |
| Redux DevTools | actions `cart/addItem` visibles avec leur `payload` |

# 4. Défis

**Défi 1 (★) — Panier persistant.** L'état initial est lu au chargement du module : `JSON.parse(localStorage.getItem('techstore_cart')) || []`, puis les totaux sont recalculés. La fonction `recalculateTotals(state)` (appelée par chaque reducer) écrit `JSON.stringify(state.items)`. Après F5, le panier et le badge sont intacts (capture 04).

**Défi 2 (★★) — Code promo POLY2027.**
```js
applyPromoCode: (state, action) => {
  if (action.payload.trim().toUpperCase() === 'POLY2027') {
    state.discountPercent = 20;
    state.promoMessage = 'Code POLY2027 appliqué : -20 %';
  } else {
    state.discountPercent = 0;
    state.promoMessage = 'Code promo invalide';
  }
}
```
`Cart.jsx` contient un champ contrôlé et un bouton « Appliquer », et affiche `totalPrice * (1 - discountPercent / 100)` en vert : 1210 DT → **968 DT** (capture 03).

**Défi 3 (★★★) — `uiSlice` et notifications toast.** Le slice `{ message: '', visible: false }` expose `showToast(message)` et `hideToast()`, et il est enregistré dans le store sous la clé `ui`. `ProductList` exécute `dispatch(addItem(p)); dispatch(showToast(...))`. `NotificationToast` lit `state.ui` et lance un effet : `const t = setTimeout(() => dispatch(hideToast()), 3000); return () => clearTimeout(t);`. Grâce au nettoyage, un nouveau clic relance bien un délai complet de 3 s.

# Ce que je retiens

1. Context = données stables (thème, utilisateur) ; Redux = données métier fréquentes (panier).
2. Redux : `dispatch(action)` → reducer pur → store → `useSelector` → re-rendu ciblé.
3. `createSlice` génère les actions et le reducer ; Immer autorise la syntaxe de mutation **uniquement** dans les reducers.
4. Toujours entourer l'application de `<Provider store={store}>`.
5. `localStorage` ne stocke que du texte : `JSON.stringify` pour écrire, `JSON.parse` pour lire.
