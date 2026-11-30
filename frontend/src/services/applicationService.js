import api from './api';

export const applicationService = {
  async createApplication(data) {
    const response = await api.post('/applications', data);
    return response.data;
  },

  async listApplications(params = {}) {
    const response = await api.get('/applications', { params });
    return response.data;
  },

  async getApplication(id) {
    const response = await api.get(`/applications/${id}`);
    return response.data;
  },

  async updateApplication(id, data) {
    const response = await api.patch(`/applications/${id}`, data);
    return response.data;
  },

  async validateApplication(id) {
    const response = await api.post(`/applications/${id}/validate`);
    return response.data;
  },

  async submitApplication(id) {
    const response = await api.post(`/applications/${id}/submit`);
    return response.data;
  },

  async getApplicationHistory(id) {
    const response = await api.get(`/applications/${id}/history`);
    return response.data;
  },

  async reviewApplication(id, reviewData) {
    const response = await api.post(`/applications/${id}/review`, reviewData);
    return response.data;
  },

  async getDashboardStats() {
    const response = await api.get('/dashboard/stats');
    return response.data;
  }
};
