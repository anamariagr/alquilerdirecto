import axios from 'axios';

const API_URL = '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  // Si el body es FormData, dejar que el browser setee el Content-Type con el boundary correcto
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authService = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  googleAuth: (credential) => api.post('/auth/google', { credential }),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
  completeOnboarding: (data) => api.post('/auth/onboarding', data),
  refresh: () => api.post('/auth/refresh'),
  sendResetLink: (data) => api.post('/auth/password/reset-link', data),
  resetPassword: (data) => api.post('/auth/password/reset', data),
};

export const propertyService = {
  index: (params) => api.get('/properties', { params }),
  areas: () => api.get('/properties/areas'),
  show: (id) => api.get(`/properties/${id}`),
  myProperties: () => api.get('/properties/mine'),
  store: (data) => api.post('/properties', data),
  update: (id, data) => api.put(`/properties/${id}`, data),
  destroy: (id) => api.delete(`/properties/${id}`),
};

export const propertyInquiryService = {
  store: (data) => api.post('/property-inquiries', data),
};

export const adminPropertyService = {
  index: (params) => api.get('/admin/properties', { params }),
  store: (data) => api.post('/admin/properties', data),
  approve: (id) => api.put(`/admin/properties/${id}/approve`),
  reject: (id) => api.put(`/admin/properties/${id}/reject`),
  suspend: (id) => api.put(`/admin/properties/${id}/suspend`),
};

export const adminUserService = {
  index: (params) => api.get('/admin/users', { params }),
  enableMessaging: (id) => api.post(`/admin/users/${id}/enable-messaging`),
  disableMessaging: (id) => api.post(`/admin/users/${id}/disable-messaging`),
};

export const favoriteService = {
  index: () => api.get('/favorites'),
  add: (propertyId) => api.post(`/favorites/${propertyId}`),
  remove: (propertyId) => api.delete(`/favorites/${propertyId}`),
};

export const savedSearchService = {
  index: () => api.get('/saved-searches'),
  store: (data) => api.post('/saved-searches', data),
  destroy: (id) => api.delete(`/saved-searches/${id}`),
};

export const blogService = {
  index: (params) => api.get('/blog', { params }),
  show: (slug) => api.get(`/blog/${slug}`),
};

export const adminBlogService = {
  index: (params) => api.get('/admin/blog', { params }),
  show: (id) => api.get(`/admin/blog/${id}`),
  update: (id, data) => api.put(`/admin/blog/${id}`, data),
  regenerate: (id) => api.post(`/admin/blog/${id}/regenerate`),
  destroy: (id) => api.delete(`/admin/blog/${id}`),
};

export const homepageService = {
  active: () => api.get('/homepage/active'),
};

export const adminHomepageService = {
  availableTypes: () => api.get('/admin/homepage/available-types'),
  layout: () => api.get('/admin/homepage/layout'),
  updateLayout: (data) => api.put('/admin/homepage/layout', data),

  banners: () => api.get('/admin/homepage/banners'),
  createBanner: (data) => api.post('/admin/homepage/banners', data),
  updateBanner: (id, data) => api.put(`/admin/homepage/banners/${id}`, data),
  deleteBanner: (id) => api.delete(`/admin/homepage/banners/${id}`),

  sections: () => api.get('/admin/homepage/sections'),
  createSection: (data) => api.post('/admin/homepage/sections', data),
  updateSection: (id, data) => api.put(`/admin/homepage/sections/${id}`, data),
  reorderSections: (order) => api.post('/admin/homepage/sections/reorder', { order }),
  deleteSection: (id) => api.delete(`/admin/homepage/sections/${id}`),
};

export default api;
