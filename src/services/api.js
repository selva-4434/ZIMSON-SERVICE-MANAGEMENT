import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
    timeout: 10000,
    headers: { 'Content-Type': 'application/json' },
});

// Request interceptor — inject JWT
api.interceptors.request.use(
    (config) => {
        const user = localStorage.getItem('zimson_user');
        if (user) {
            const { token } = JSON.parse(user);
            if (token) config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (err) => Promise.reject(err)
);

// Response interceptor — handle 401
api.interceptors.response.use(
    (res) => res,
    (err) => {
        if (err.response?.status === 401) {
            localStorage.removeItem('zimson_user');
            window.location.href = '/login';
        }
        return Promise.reject(err);
    }
);

export default api;
