import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = String(error.config?.url || '');
    const isAuthCredentialCall =
      url.includes('/auth/login') ||
      url.includes('/auth/register') ||
      url.includes('/auth/password') ||
      url.includes('/auth/account');

    if (status === 401 && !isAuthCredentialCall) {
      const hadToken = Boolean(localStorage.getItem('token'));
      localStorage.removeItem('token');
      if (hadToken) {
        window.dispatchEvent(new CustomEvent('auth:expired'));
      }
    }

    return Promise.reject(error);
  }
);

export default api;
