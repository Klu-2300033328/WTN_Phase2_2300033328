import axios from 'axios';
import { API_BASE } from '../data/seedData';

const api = axios.create({ baseURL: API_BASE, timeout: 4000 });

api.interceptors.request.use(config => {
  const token = sessionStorage.getItem('jwt_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
