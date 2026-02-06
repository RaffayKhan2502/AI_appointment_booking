import axios from 'axios';

const API_URL = 'http://localhost:3000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const login = (email, password) => api.post('/auth/login', { email, password });
export const signup = (email, password, name) => api.post('/auth/signup', { email, password, name });
export const sendMessage = (message, sessionId) => api.post('/chat/message', { message, sessionId });
export const getHistory = (sessionId) => api.get(`/chat/history?sessionId=${sessionId}`);
export const getAppointments = () => api.get('/appointments');

export default api;
