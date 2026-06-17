import axios from 'axios';
import { toast } from 'react-hot-toast';

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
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
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const { status, data } = error.response;

      if (status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        if (
          window.location.pathname !== '/login' &&
          window.location.pathname !== '/register'
        ) {
          toast.error('Session expired. Please log in again.');
          window.location.href = '/login';
        }
      }

      if (status === 403) {
        toast.error('You do not have permission to perform this action.');
      }

      if (status === 429) {
        toast.error('Too many requests. Please try again later.');
      }

      if (status >= 500) {
        toast.error('Server error. Please try again later.');
      }

      const message =
        data?.message || data?.error || 'An unexpected error occurred.';
      error.message = message;
    } else if (error.request) {
      error.message = 'No response from server. Please check your connection.';
      toast.error('Network error. Please check your connection.');
    }

    return Promise.reject(error);
  }
);

export default api;
