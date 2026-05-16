import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// Attach admin JWT token on requests if present
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('bb_admin_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      const path = window.location.pathname;
      if (path.startsWith('/admin') && path !== '/admin/login') {
        localStorage.removeItem('bb_admin_token');
        window.location.href = '/admin/login';
      }
    }
    return Promise.reject(error);
  }
);

// Products
export const productsApi = {
  getAll: (params?: Record<string, any>) => api.get('/products', { params }),
  // NestJS returns id (UUID), not _id
  getById: (id: string) => api.get(`/products/${id}`),
  getBySlug: (slug: string) => api.get(`/products/slug/${slug}`),
  getCategories: () => api.get('/products/categories'),
  create: (data: any) => api.post('/products', data),
  update: (id: string, data: any) => api.put(`/products/${id}`, data),
  delete: (id: string) => api.delete(`/products/${id}`),
};

// Orders
export const ordersApi = {
  create: (data: any) => api.post('/orders', data),
  getAll: (params?: Record<string, any>) => api.get('/orders', { params }),
  getById: (id: string) => api.get(`/orders/${id}`),
  getStats: () => api.get('/orders/stats'),
  updateStatus: (id: string, status: string) =>
    api.patch(`/orders/${id}/status`, { status }),
};

// Customers
export const customersApi = {
  lookup: (email: string) => api.get('/customers/lookup', { params: { email } }),
  getAll: (params?: Record<string, any>) => api.get('/customers', { params }),
};

// Upload
export const uploadApi = {
  image: (formData: FormData) =>
    api.post('/upload/image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  images: (formData: FormData) =>
    api.post('/upload/images', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  video: (formData: FormData) =>
    api.post('/upload/video', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  delete: (publicId: string, type = 'image') =>
    api.delete(`/upload/${publicId}`, { params: { type } }),
};

// Settings
export const settingsApi = {
  get: () => api.get('/settings'),
  update: (data: any) => api.put('/settings', data),
};

// Admin
export const adminApi = {
  login: (credentials: { email: string; password: string }) =>
    api.post('/admin/login', credentials),
  getMe: () => api.get('/admin/me'),
  getDashboard: () => api.get('/admin/dashboard'),
};

export default api;
