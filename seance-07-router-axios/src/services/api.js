import axios from 'axios';

// Instance Axios centralisée : l'URL de base n'est écrite qu'une seule fois
const api = axios.create({
  baseURL: 'http://localhost:5000/api'
});

export default api;
