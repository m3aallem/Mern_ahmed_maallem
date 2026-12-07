// =====================================================================
// Séance 1 — Exercice 2 : les notions JavaScript de la séance
// Lancer : node exercices_js.js
// =====================================================================
const produits = [
  { nom: 'Clavier', prix: 45 },
  { nom: 'Écran', prix: 320 },
  { nom: 'Souris', prix: 25 }
];

// 1. Déstructuration : extraire nom et prix du premier produit
const { nom, prix } = produits[0];
console.log(nom, prix); // Clavier 45

// 2. find : le produit qui s'appelle 'Souris'
const souris = produits.find(p => p.nom === 'Souris');
console.log(souris.prix); // 25

// 3. filter : les produits dont le prix est < 100
const pasChers = produits.filter(p => p.prix < 100);
console.log(pasChers); // [ { nom: 'Clavier', prix: 45 }, { nom: 'Souris', prix: 25 } ]

// 4. Fonction fléchée : prix moins 10 %
const avecRemise = (p) => p * 0.9;
console.log(avecRemise(320)); // 288

// ---------------------------------------------------------------------
// Bonus (support « Fondations MERN ») : défis ES6+
// ---------------------------------------------------------------------
console.log('\n--- Bonus ES6+ ---');

// map : transformer chaque élément
console.log(produits.map(p => p.nom)); // [ 'Clavier', 'Écran', 'Souris' ]

// Déstructuration avec renommage + valeur par défaut
const utilisateur = { nomUtilisateur: 'Ali' }; // pas de champ role
const { nomUtilisateur, role: statut = 'invité' } = utilisateur;
console.log(nomUtilisateur, statut); // Ali invité

// Spread : nouveau tableau enrichi sans modifier l'original (immutabilité)
const technos = ['React', 'Express'];
const technos2 = [...technos, 'MongoDB'];
console.log(technos, technos2); // [ 'React', 'Express' ] [ 'React', 'Express', 'MongoDB' ]

// Rest : rassembler le reste
const [premier, ...reste] = ['HTML', 'CSS', 'JavaScript'];
console.log(premier, reste); // HTML [ 'CSS', 'JavaScript' ]

// filter puis map : noms (en majuscules) des étudiants avec une note >= 15
const etudiants = [
  { nom: 'Youssef', note: 16 },
  { nom: 'Aya', note: 18 },
  { nom: 'Karim', note: 11 }
];
console.log(etudiants.filter(e => e.note >= 15).map(e => e.nom.toUpperCase())); // [ 'YOUSSEF', 'AYA' ]

// async/await + try/catch : simuler une attente de données
const chargerDonnees = (echec) =>
  new Promise((resolve, reject) =>
    setTimeout(() => (echec ? reject(new Error('Serveur injoignable')) : resolve(['article 1', 'article 2'])), 300)
  );

async function demo() {
  try {
    const data = await chargerDonnees(false);
    console.log('Données reçues :', data);
    await chargerDonnees(true);
  } catch (err) {
    console.log('Erreur capturée :', err.message);
  }
}

// Ordre d'exécution : synchrone -> promesses (microtâches) -> timers
console.log('1 : début (synchrone)');
setTimeout(() => console.log('2 : timer (setTimeout)'), 0);
Promise.resolve().then(() => console.log('3 : promesse (prioritaire)'));
console.log('4 : fin (synchrone)');

demo();
