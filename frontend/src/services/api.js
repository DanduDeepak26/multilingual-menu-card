import axios from 'axios';

// Dynamically toggles between production cloud URL (Vercel env) and local development
const API = axios.create({ 
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' 
});

// Request interceptor to automatically attach JWT to every protected outgoing request
API.interceptors.request.use((req) => {
  const token = localStorage.getItem('token');
  if (token) {
    req.headers.authorization = `Bearer ${token}`;
  }
  return req;
});

// Authentication API Endpoints
export const authLogin = (formData) => API.post('/auth/login', formData);
export const authRegister = (formData) => API.post('/auth/register', formData);

// Menu Management API Endpoints
export const fetchMenu = (resId) => API.get(`/menu/${resId}`);
export const addMenuItem = (formData) => API.post('/menu', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const updateMenuItem = (id, formData) => API.put(`/menu/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const deleteMenuItem = (id) => API.delete(`/menu/${id}`);

// Analytics API Endpoints
export const fetchAnalytics = (resId) => API.get(`/analytics/${resId}`);
export const logView = (payload) => API.post('/analytics/view', payload);