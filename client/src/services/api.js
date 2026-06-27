import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Response interceptor to handle authorization errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // If unauthorized and we're not currently on auth screens, we could redirect or handle it
    if (error.response && error.response.status === 401) {
      console.warn('API Session expired or unauthorized');
    }
    return Promise.reject(error);
  }
);

export default api;
