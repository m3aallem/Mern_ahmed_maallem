import React from 'react';
import ReactDOM from 'react-dom/client';
// Étape 1 — ACTIVER : BrowserRouter une seule fois, à la racine
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
