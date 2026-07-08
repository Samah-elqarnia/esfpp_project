import axios from 'axios';

const BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

const client = axios.create({
  baseURL: BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

client.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const response = error.response;
    if (response?.status === 401) {
      localStorage.removeItem('authToken');
      localStorage.removeItem('authUser');
      window.location.assign('/login');
    }
    const err = new Error(response?.data?.message || error.message || 'Request failed');
    err.status = response?.status;
    err.data = response?.data;
    return Promise.reject(err);
  }
);

export default {
  request(methodOrPath, options = {}) {
    if (typeof methodOrPath === 'string' && !options.url) {
      return client({ url: methodOrPath, method: options.method || 'GET', data: options.body, params: options.params });
    }
    return client(methodOrPath);
  },
};
