import axios from 'axios';

// Legge la base URL da variabile d'ambiente Vite con fallback locale per json-server
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

// Istanza Axios condivisa da tutti i servizi applicativi
const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 10000,
});

export default api;