import axios from 'axios';
import { store } from '../redux/store';
import { logout } from '../redux/authSlice';

const api = axios.create({
  baseURL: 'http://localhost:5000/api'
});

// Étape 2 — Intercepteur de REQUÊTE : ajoute automatiquement "Authorization: Bearer <token>".
// api.js n'est pas un composant : pas de useSelector, on lit directement store.getState().
api.interceptors.request.use((config) => {
  const token = store.getState().auth.token || localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config; // indispensable
});

// Défi 2 — Intercepteur de RÉPONSE : un 401 sur une route privée = session invalide/expirée
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || '';
    if (error.response?.status === 401 && !url.includes('/auth/login')) {
      store.dispatch(logout());
      window.location.assign('/login');
    }
    return Promise.reject(error);
  }
);

export default api;
