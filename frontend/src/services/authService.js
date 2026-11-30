import api from './api';

export const authService = {
  async register(userData) {
    const response = await api.post('/auth/register', userData);
    if (response.data.token) {
      localStorage.setItem('onboardiq_token', response.data.token);
      localStorage.setItem('onboardiq_user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  async login(credentials) {
    const response = await api.post('/auth/login', credentials);
    if (response.data.token) {
      localStorage.setItem('onboardiq_token', response.data.token);
      localStorage.setItem('onboardiq_user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  async getCurrentUser() {
    const response = await api.get('/auth/me');
    return response.data;
  },

  logout() {
    localStorage.removeItem('onboardiq_token');
    localStorage.removeItem('onboardiq_user');
  },

  getStoredUser() {
    try {
      const userStr = localStorage.getItem('onboardiq_user');
      return userStr ? JSON.parse(userStr) : null;
    } catch {
      return null;
    }
  },

  getToken() {
    return localStorage.getItem('onboardiq_token');
  }
};
