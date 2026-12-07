import React, { useState, useEffect } from 'react';

// Défi 1 : bornes du compteur
const MAX = 50;
const MIN = -50;

export default function Counter() {
  // Initialisation paresseuse : la fonction n'est exécutée qu'au premier rendu
  const [count, setCount] = useState(() => {
    const saved = localStorage.getItem('mon_compteur_valeur');
    return saved !== null ? parseInt(saved, 10) : 0;
  });
  const [step, setStep] = useState(1);
  const [message, setMessage] = useState('Aucun clic pour le moment');
  const [totalClics, setTotalClics] = useState(0);
  // Défi 2 : l'historique est relu depuis le localStorage (tableau -> JSON.parse)
  const [historique, setHistorique] = useState(() => {
    const saved = localStorage.getItem('mon_compteur_historique');
    return saved ? JSON.parse(saved) : [];
  });

  // Effet A : titre de l'onglet synchronisé avec count
  useEffect(() => {
    document.title = 'Compteur : ' + count;
  }, [count]);

  // Effet B : sauvegarde du compteur
  useEffect(() => {
    localStorage.setItem('mon_compteur_valeur', count.toString());
  }, [count]);

  // Défi 2 : sauvegarde de l'historique (un tableau doit être sérialisé en texte JSON)
  useEffect(() => {
    localStorage.setItem('mon_compteur_historique', JSON.stringify(historique));
  }, [historique]);

  const handleIncrement = () => {
    // Défi 1 : on refuse de dépasser +50
    if (count + step > MAX) {
      setMessage(`Seuil maximal de ${MAX} atteint !`);
      return;
    }
    setCount(count + step);
    setMessage('Ajout de ' + step);
    setTotalClics(totalClics + 1);
    setHistorique([...historique, '+' + step]); // nouveau tableau (jamais de push sur l'état)
  };

  const handleDecrement = () => {
    if (count - step < MIN) {
      setMessage(`Seuil minimal de ${MIN} atteint !`);
      return;
    }
    setCount(count - step);
    setMessage('Retrait de ' + step);
    setTotalClics(totalClics + 1);
    setHistorique([...historique, '-' + step]);
  };

  const handleReset = () => {
    setCount(0);
    setMessage('Remise a zero');
    setTotalClics(totalClics + 1);
    setHistorique([]);
  };

  // Défi 3 : piloter le compteur avec les flèches du clavier.
  // L'écouteur est attaché sur window et DÉTACHÉ par la fonction de nettoyage.
  // Les dépendances font ré-attacher l'écouteur avec les valeurs à jour.
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        handleIncrement();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        handleDecrement();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [count, step, totalClics, historique]); // eslint-disable-line react-hooks/exhaustive-deps

  const getStyleClass = () => {
    if (count > 0) return 'counter-display positive';
    if (count < 0) return 'counter-display negative';
    return 'counter-display zero';
  };

  const alerte = message.startsWith('Seuil');

  return (
    <div className="counter-card">
      <div className={getStyleClass()}>{count}</div>

      <div className="btn-group">
        <button className="btn btn-dec" onClick={handleDecrement} disabled={count - step < MIN}>
          -{step}
        </button>
        <button className="btn btn-reset" onClick={handleReset}>
          Reset
        </button>
        <button className="btn btn-inc" onClick={handleIncrement} disabled={count + step > MAX}>
          +{step}
        </button>
      </div>

      <div className="step-control">
        <label htmlFor="step-select">Pas d'incrémentation :</label>
        <select id="step-select" value={step} onChange={(e) => setStep(parseInt(e.target.value, 10))}>
          <option value="1">1</option>
          <option value="2">2</option>
          <option value="5">5</option>
          <option value="10">10</option>
        </select>
      </div>

      <p style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '10px' }}>
        Astuce : flèches ↑ / ↓ du clavier · bornes {MIN} / +{MAX}
      </p>

      <div
        style={{
          marginTop: '16px',
          textAlign: 'left',
          background: '#f8fafc',
          padding: '14px',
          borderRadius: '8px',
          border: '1px solid #e2e8f0',
          fontSize: '0.9rem'
        }}
      >
        <p style={{ marginBottom: '6px', color: alerte ? '#e11d48' : 'inherit', fontWeight: alerte ? 700 : 400 }}>
          📢 <strong>Dernière action :</strong> {message}
        </p>
        <p style={{ marginBottom: '6px' }}>
          🔢 <strong>Nombre total de clics :</strong> {totalClics}
        </p>
        {historique.length > 0 && (
          <p>
            📜 <strong>Historique :</strong> {historique.join(', ')}
          </p>
        )}
      </div>
    </div>
  );
}
