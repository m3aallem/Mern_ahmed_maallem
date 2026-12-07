import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const CATEGORIES = ['Tous', 'Architecture', 'Front-End', 'Back-End', 'Cybersecurite'];

export default function ArticleList() {
  // Le triptyque asynchrone : données / chargement / erreur
  const [articles, setArticles] = useState([]); // [] et jamais null : articles.map ne plante pas
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  // Défi 2 : filtre local par catégorie (aucune requête supplémentaire)
  const [categorieActive, setCategorieActive] = useState('Tous');

  useEffect(() => {
    async function fetchArticles() {
      try {
        setLoading(true);
        const res = await api.get('/articles');
        setArticles(res.data); // Axios range le JSON dans res.data
      } catch (err) {
        setError('Impossible de contacter le serveur Express (port 5000).');
      } finally {
        setLoading(false); // exécuté dans tous les cas
      }
    }
    fetchArticles();
  }, []); // [] : une seule fois, au montage

  if (loading) return <p>Chargement des articles depuis Express...</p>;
  if (error) return <div style={{ color: 'red' }}>Erreur : {error}</div>;

  const visibles = categorieActive === 'Tous'
    ? articles
    : articles.filter((a) => a.categorie === categorieActive);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h2 style={{ fontSize: '1.6rem', fontWeight: 'bold' }}>Catalogue des Articles ({visibles.length})</h2>
        <Link to="/nouveau" className="btn-primary">+ Nouvel Article</Link>
      </div>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '18px', flexWrap: 'wrap' }}>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            className={categorieActive === cat ? 'filter-btn active' : 'filter-btn'}
            onClick={() => setCategorieActive(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="card-grid">
        {visibles.map((article) => (
          <div key={article.id} className="card">
            <span className="badge">{article.categorie}</span>
            <h3 style={{ margin: '10px 0 6px' }}>{article.titre}</h3>
            <p style={{ fontSize: '0.85rem', color: '#64748b' }}>Par {article.auteur}</p>
            <p style={{ marginTop: '8px' }}>{article.contenu}</p>
            {/* Lien dynamique vers la route /articles/:id */}
            <Link to={`/articles/${article.id}`} style={{ display: 'inline-block', marginTop: '10px', fontWeight: 600 }}>
              Lire le détail &rarr;
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
