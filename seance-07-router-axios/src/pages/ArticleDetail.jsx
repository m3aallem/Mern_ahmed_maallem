import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';

export default function ArticleDetail() {
  const { id } = useParams();       // /articles/2 -> { id: "2" } (toujours une chaîne)
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchOne() {
      try {
        setLoading(true);
        const res = await api.get(`/articles/${id}`);
        setArticle(res.data);
      } catch {
        setArticle(null); // 404 côté Express
      } finally {
        setLoading(false);
      }
    }
    fetchOne();
  }, [id]); // relancé si l'id de l'URL change

  // Défi 1 : suppression puis redirection par le code
  const handleDelete = async () => {
    if (!window.confirm('Supprimer cet article ?')) return;
    await api.delete(`/articles/${id}`);
    navigate('/articles');
  };

  if (loading) return <p>Chargement...</p>;
  if (!article) return <p>Article introuvable. <Link to="/articles">Retour</Link></p>;

  return (
    <article style={{ background: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span className="badge">{article.categorie}</span>
        <button
          onClick={handleDelete}
          style={{ background: '#fee2e2', color: '#b91c1c', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
        >
          Supprimer
        </button>
      </div>
      <h1 style={{ fontSize: '1.8rem', margin: '12px 0 8px' }}>{article.titre}</h1>
      <p style={{ color: '#64748b', marginBottom: '16px' }}>Par <strong>{article.auteur}</strong></p>
      <p style={{ lineHeight: 1.7 }}>{article.contenu}</p>
      <div style={{ marginTop: '20px' }}><Link to="/articles">&larr; Retour à la liste</Link></div>
    </article>
  );
}
