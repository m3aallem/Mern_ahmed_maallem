import React from 'react';
import { NavLink } from 'react-router-dom';

// <NavLink> (et non <a href>) : pas de rechargement, l'état React est conservé.
// isActive permet d'allumer l'onglet de la page courante.
const lien = ({ isActive }) => (isActive ? 'nav-link active' : 'nav-link');

export default function Navbar() {
  return (
    <header style={{ backgroundColor: '#1e3a8a', color: 'white', padding: '14px 20px' }}>
      <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ fontSize: '1.2rem' }}>Polytech Portal -- MERN S7</h1>
        <nav style={{ display: 'flex', gap: '8px' }}>
          {/* "end" : Accueil n'est actif que sur "/" exactement */}
          <NavLink to="/" end className={lien}>Accueil</NavLink>
          <NavLink to="/articles" className={lien}>Articles (API)</NavLink>
          <NavLink to="/nouveau" className={lien}>+ Publier</NavLink>
          <NavLink to="/a-propos" className={lien}>À propos</NavLink>
        </nav>
      </div>
    </header>
  );
}
