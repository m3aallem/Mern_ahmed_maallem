import React from 'react';
import { Routes, Route } from 'react-router-dom';
import RootLayout from './layouts/RootLayout';
import Accueil from './pages/Accueil';
import ArticleList from './pages/ArticleList';
import ArticleDetail from './pages/ArticleDetail';
import ArticleCreate from './pages/ArticleCreate';
import APropos from './pages/APropos';
import NotFound from './pages/NotFound';

// Étape 3 — DÉCLARER : routes imbriquées dans un layout commun (Navbar/Footer écrits une seule fois)
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<RootLayout />}>
        <Route index element={<Accueil />} />                       {/* "/" */}
        <Route path="articles" element={<ArticleList />} />          {/* "/articles" */}
        <Route path="articles/:id" element={<ArticleDetail />} />    {/* "/articles/2" */}
        <Route path="nouveau" element={<ArticleCreate />} />
        <Route path="a-propos" element={<APropos />} />
        <Route path="*" element={<NotFound />} />                    {/* toute autre URL */}
      </Route>
    </Routes>
  );
}
